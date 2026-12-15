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
export type WriteResult = { ok: true } | { ok: false; error: string; problems: Problem[] }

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
      return { ok: false, error: e.message, problems: problemsOf(e) }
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
