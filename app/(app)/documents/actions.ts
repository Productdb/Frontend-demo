'use server'

import { revalidatePath } from 'next/cache'
import { attempt, text, type ActionResult } from '@/lib/ospi/actions'
import { ospi } from '@/lib/ospi/server'
import type { DocumentView, ProductView } from '@/lib/ospi/types'

export type UploadState = ActionResult<{ title: string }> | null

export async function uploadDocument(_prev: UploadState, form: FormData): Promise<UploadState> {
  const file = form.get('file')
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: 'Kies een bestand.' }

  // Optional link to a product, given by OSPI code or id.
  let productId: string | null = null
  const product = text(form, 'product')
  if (product) {
    const found = await attempt(() => ospi<ProductView>(`/api/v1/products/${encodeURIComponent(product)}`))
    if (!found.ok) return { ok: false, error: `Product "${product}" niet gevonden.` }
    productId = found.data.id
  }

  const out = new FormData()
  out.set('file', file, file.name)
  for (const k of ['kind', 'title', 'language', 'audience']) {
    const v = text(form, k)
    if (v) out.set(k, v)
  }
  if (productId) out.set('product_id', productId)

  const res = await attempt(() => ospi<DocumentView>('/api/v1/documents', { method: 'POST', form: out }))
  if (!res.ok) return res
  revalidatePath('/documents')
  if (productId) revalidatePath(`/products/${productId}`)
  return { ok: true, data: { title: res.data.title } }
}

export async function removeDocument(id: string) {
  const res = await attempt(() => ospi(`/api/v1/documents/${id}/remove`, { method: 'POST' }))
  revalidatePath('/documents')
  return res
}
