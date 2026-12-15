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
    nonCustomerPriceMinor?: number | null
    note?: string | null
  }
): Promise<WriteResult> {
  return write(() => ospi(`/api/v1/offers`, { method: 'POST', body: input }), id)
}

/** PATCH /offers/{id}: base price and the price for non-customers (null clears it). */
export async function updateOfferPrices(
  id: string,
  offerId: string,
  input: { version: number; listPriceMinor: number | null; nonCustomerPriceMinor: number | null }
): Promise<WriteResult> {
  return write(() => ospi(`/api/v1/offers/${encodeURIComponent(offerId)}`, { method: 'PATCH', body: input }), id)
}

export async function withdrawOffer(id: string, offerId: string): Promise<WriteResult> {
  return write(() => ospi(`/api/v1/offers/${encodeURIComponent(offerId)}/withdraw`, { method: 'POST' }), id)
}

/** POST /products/{id}/status: CONCEPT → ACTIVE → END_OF_LIFE (OSPI refuses going back). */
export async function changeProductStatus(
  id: string,
  status: 'ACTIVE' | 'END_OF_LIFE',
  reason?: string | null,
  /** End of life: the OSPI code of the product that takes its place (a public REPLACED_BY link). */
  replacedBy?: string | null
): Promise<WriteResult> {
  return write(async () => {
    if (replacedBy) {
      // Link first: a wrong code then fails before the status changes, which cannot be undone.
      await ospi(`/api/v1/products/${encodeURIComponent(id)}/relationships`, {
        method: 'POST',
        body: { type: 'REPLACED_BY', target: replacedBy, visibility: 'PUBLIC', note: reason || undefined },
      })
    }
    await ospi(`/api/v1/products/${encodeURIComponent(id)}/status`, { method: 'POST', body: { status, reason: reason || undefined } })
  }, id)
}

/** Own products matching a name or code, for picking a replacement. */
export async function searchOwnProducts(q: string, exceptId: string): Promise<{ id: string; ospiId: string; name: string; status: string }[]> {
  try {
    const r = await ospi<{ data: { id: string; ospiId: string; name: string; status: string }[] }>('/api/v1/products', {
      query: { q: q.trim() || undefined, pageSize: 10, sort: '-updatedAt' },
    })
    return r.data.filter(p => p.id !== exceptId && p.status !== 'END_OF_LIFE').map(p => ({ id: p.id, ospiId: p.ospiId, name: p.name, status: p.status }))
  } catch (e) {
    unstable_rethrow(e)
    return []
  }
}

export type ContentInput = {
  kind: string
  title: string
  summary?: string | null
  body?: string | null
  language?: string | null
  coverImageUrl?: string | null
  canonicalUrl?: string | null
  videoUrl?: string | null
  authorName?: string | null
  sourceName?: string | null
  rating?: number | null
  tags?: string[]
  productCodes?: string[]
}

/** Producer content (blogs, reviews, news) for the sellers it supplies. */
export async function createContent(id: string, input: ContentInput, publish: boolean): Promise<WriteResult> {
  return write(async () => {
    const created = await ospi<{ id: string }>(`/api/v1/content`, { method: 'POST', body: input })
    if (publish) await ospi(`/api/v1/content/${encodeURIComponent(created.id)}/publish`, { method: 'POST' })
  }, id)
}

export async function updateContent(id: string, contentId: string, version: number, input: ContentInput): Promise<WriteResult> {
  return write(() => ospi(`/api/v1/content/${encodeURIComponent(contentId)}`, { method: 'PATCH', body: { version, ...input } }), id)
}

export async function contentAction(id: string, contentId: string, action: 'publish' | 'withdraw' | 'delete'): Promise<WriteResult> {
  return write(
    () =>
      action === 'delete'
        ? ospi(`/api/v1/content/${encodeURIComponent(contentId)}`, { method: 'DELETE' })
        : ospi(`/api/v1/content/${encodeURIComponent(contentId)}/${action}`, { method: 'POST' }),
    id
  )
}

// ---- Brand, sales markets and recommended retail prices (ADR-R350) ----

/** PATCH /products/{id}: brand ('' clears it) and the countries it is sold in ([] = not limited). */
export async function saveBrandAndMarkets(id: string, input: { brand: string; salesMarkets: string[]; version: number }): Promise<WriteResult> {
  return write(
    () =>
      ospi(`/api/v1/products/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: { brand: input.brand.trim(), salesMarkets: input.salesMarkets, version: input.version },
      }),
    id
  )
}

/** PUT /products/{id}/recommended-prices: replaces every recommended consumer price (incl. VAT). */
export async function saveRecommendedPrices(
  id: string,
  input: { visibleTo: string; prices: { currency: string; country: string | null; priceMinor: number; vatRatePercent: number | null }[] }
): Promise<WriteResult> {
  return write(() => ospi(`/api/v1/products/${encodeURIComponent(id)}/recommended-prices`, { method: 'PUT', body: input }), id)
}

/** Uploads a file for a content article as a PUBLIC document of the product, so sellers can open it. */
export async function uploadContentFile(
  id: string,
  form: FormData
): Promise<{ ok: true; url: string; title: string; isImage: boolean } | { ok: false; error: string }> {
  const file = form.get('file')
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: 'Kies een bestand.' }
  const isImage = file.type.startsWith('image/')
  const out = new FormData()
  out.set('file', file, file.name)
  out.set('kind', isImage ? 'IMAGE' : String(form.get('kind') || 'OTHER'))
  out.set('title', String(form.get('title') || file.name.replace(/\.[^.]+$/, '')))
  out.set('audience', 'PUBLIC')
  out.set('product_id', id)
  try {
    const d = await ospi<{ title: string; publicUrl?: string | null }>('/api/v1/documents', { method: 'POST', form: out })
    revalidatePath(`/products/${id}`)
    if (!d.publicUrl) return { ok: false, error: 'Opgeladen, maar OSPI gaf geen publieke link terug.' }
    return { ok: true, url: d.publicUrl, title: d.title, isImage }
  } catch (e) {
    unstable_rethrow(e)
    if (e instanceof OspiError) return { ok: false, error: e.message }
    return { ok: false, error: 'OSPI is niet bereikbaar. Probeer later opnieuw.' }
  }
}
