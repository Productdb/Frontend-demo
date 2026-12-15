'use server'

import { revalidatePath } from 'next/cache'
import { unstable_rethrow } from 'next/navigation'
import { OspiError } from '@/lib/ospi/client'
import { ospi, softly } from '@/lib/ospi/server'
import type { ProductView } from '@/lib/ospi/types'

export type SaveResult = { ok: true } | { ok: false; error: string }

/** PATCH /products/{id}: name and description, with the version last read. */
export async function saveProduct(id: string, input: { name: string; description: string; version: number }): Promise<SaveResult> {
  try {
    await ospi<ProductView>(`/api/v1/products/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: { name: input.name.trim(), description: input.description, version: input.version },
    })
  } catch (e) {
    if (e instanceof OspiError) {
      if (e.code === 'VERSION_CONFLICT') {
        return { ok: false, error: 'Iemand anders heeft dit product intussen gewijzigd. Herlaad de pagina en probeer opnieuw.' }
      }
      return { ok: false, error: e.message }
    }
    throw e
  }
  revalidatePath(`/products/${id}`)
  revalidatePath('/products')
  return { ok: true }
}

export type Problem = { path: string; message: string }
export type WriteResult = { ok: true } | { ok: false; error: string; problems: Problem[]; code?: string }

function problemsOf(e: OspiError): Problem[] {
  if (!Array.isArray(e.details)) return []
  return e.details.map((d: any) => ({ path: String(d?.attribute ?? d?.path ?? ''), message: String(d?.message ?? '') }))
}

async function write(fn: () => Promise<unknown>, id: string): Promise<WriteResult> {
  try {
    await fn()
  } catch (e) {
    unstable_rethrow(e)
    if (e instanceof OspiError) {
      if (e.code === 'VERSION_CONFLICT') {
        return { ok: false, error: 'Iemand anders heeft dit product intussen gewijzigd. Herlaad de pagina en probeer opnieuw.', problems: [] }
      }
      if (e.status === 403) return { ok: false, error: 'Je hebt hiervoor geen toestemming in dit bedrijf.', problems: [] }
      return { ok: false, error: e.message, problems: problemsOf(e), code: e.code }
    }
    return { ok: false, error: 'OSPI is niet bereikbaar. Probeer later opnieuw.', problems: [] }
  }
  revalidatePath(`/products/${id}`)
  revalidatePath('/products')
  revalidatePath('/compliance')
  return { ok: true }
}

/** PUT /products/{id}/attributes: only the changed attributes; null removes a value. */
export async function saveAttributes(id: string, version: number, attributes: Record<string, unknown>): Promise<WriteResult> {
  return write(() => ospi(`/api/v1/products/${encodeURIComponent(id)}/attributes`, { method: 'PUT', body: { version, attributes } }), id)
}

/** The allowed values (code and name) of ENUM attributes, for the edit form. */
export async function loadEnumOptions(codes: string[]): Promise<Record<string, { code: string; name: string }[]>> {
  const lists = await Promise.all(
    codes.map(c =>
      softly(ospi<{ code: string; names: Record<string, string> | null; name?: string }[]>(`/api/v1/taxonomy/attributes/${encodeURIComponent(c)}/values`), [])
    )
  )
  return Object.fromEntries(
    codes.map((c, i) => [c, lists[i].map(v => ({ code: v.code, name: v.names?.nl || v.names?.en || v.name || v.code }))])
  )
}

export async function createPassport(id: string): Promise<WriteResult> {
  return write(() => ospi(`/api/v1/products/${encodeURIComponent(id)}/passport`, { method: 'POST', body: {} }), id)
}

/** PATCH the passport draft: `{section: {field: value}}`, null clears a field. */
export async function savePassportDraft(id: string, data: Record<string, Record<string, unknown>>): Promise<WriteResult> {
  return write(() => ospi(`/api/v1/products/${encodeURIComponent(id)}/passport/draft`, { method: 'PATCH', body: { data } }), id)
}

export async function publishPassport(id: string): Promise<WriteResult> {
  return write(() => ospi(`/api/v1/products/${encodeURIComponent(id)}/passport/publish`, { method: 'POST' }), id)
}

// ---- Creating variants, batches, serials and offers from the product page ----

/** POST /products/{id}/variants: a child product with its own OSPI code (DDDD segment). */
export async function createVariant(
  id: string,
  input: { name: string; description?: string | null; variantCode?: string | null; attributes: Record<string, unknown> }
): Promise<WriteResult> {
  return write(() => ospi(`/api/v1/products/${encodeURIComponent(id)}/variants`, { method: 'POST', body: input }), id)
}

/**
 * Batches and serials are bound to a published product revision (an immutable snapshot of the
 * definition). This publishes the open draft revision, or takes a new snapshot and publishes it.
 */
export async function publishCurrentDefinition(id: string, label?: string | null): Promise<WriteResult> {
  const base = `/api/v1/products/${encodeURIComponent(id)}/revisions`
  return write(async () => {
    const revs = await ospi<{ id: string; status: string }[]>(base)
    const draft = revs.find(r => r.status === 'DRAFT') ?? (await ospi<{ id: string }>(base, { method: 'POST', body: { label: label || null } }))
    await ospi(`${base}/${draft.id}/publish`, { method: 'POST' })
  }, id)
}

export async function createBatch(
  id: string,
  input: { number?: string | null; lotReference?: string | null; producedFrom?: string | null; producedTo?: string | null; quantity?: number | null; unit?: string | null; notes?: string | null }
): Promise<WriteResult> {
  return write(() => ospi(`/api/v1/products/${encodeURIComponent(id)}/batches`, { method: 'POST', body: input }), id)
}

export async function createSerials(
  id: string,
  input: { count?: number; references?: string[]; batchId?: string | null; producedAt?: string | null }
): Promise<WriteResult> {
  return write(() => ospi(`/api/v1/products/${encodeURIComponent(id)}/serials`, { method: 'POST', body: input }), id)
}

export async function createOffer(
  id: string,
  input: {
    productCode: string
    currency: string
    unit?: string | null
    listPriceMinor?: number | null
    vatRatePercent?: number | null
    minOrderQty?: number | null
    leadTimeDays?: number | null
    visibleTo?: string
    priceVisibleTo?: string
    note?: string | null
  }
): Promise<WriteResult> {
  return write(() => ospi(`/api/v1/offers`, { method: 'POST', body: input }), id)
}

export async function withdrawOffer(id: string, offerId: string): Promise<WriteResult> {
  return write(() => ospi(`/api/v1/offers/${encodeURIComponent(offerId)}/withdraw`, { method: 'POST' }), id)
}
