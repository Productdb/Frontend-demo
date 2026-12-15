'use server'

import { revalidatePath } from 'next/cache'
import { attempt, type ActionResult } from '@/lib/ospi/actions'
import { ospi } from '@/lib/ospi/server'
import type { CertificateView, DocumentView } from '@/lib/ospi/types'

const done = (id: string) => revalidatePath(`/products/${id}`)

/** PATCH /documents/{id}: the product versions a document or image applies to (null = open). */
export async function setDocumentVersions(productId: string, documentId: string, revisionFrom: number | null, revisionTo: number | null): Promise<ActionResult<DocumentView>> {
  const res = await attempt(() => ospi<DocumentView>(`/api/v1/documents/${encodeURIComponent(documentId)}`, { method: 'PATCH', body: { revisionFrom, revisionTo } }))
  if (res.ok) done(productId)
  return res
}

export type CertificateInput = {
  kind: string
  scheme: string
  issuer?: string | null
  reference?: string | null
  validUntil?: string | null
  statedBy: 'SELF_DECLARED' | 'THIRD_PARTY'
  visibility: 'PRIVATE' | 'PARTNERS' | 'PUBLIC'
  documentId?: string | null
  revisionFrom?: number | null
  revisionTo?: number | null
}

/** POST /certificates for this product. */
export async function addCertificate(productId: string, input: CertificateInput): Promise<ActionResult<CertificateView>> {
  const res = await attempt(() => ospi<CertificateView>(`/api/v1/certificates`, { method: 'POST', body: { ...input, productId } }))
  if (res.ok) done(productId)
  return res
}

/** PATCH /certificates/{id}: the product versions it applies to. */
export async function setCertificateVersions(productId: string, c: CertificateView, revisionFrom: number | null, revisionTo: number | null): Promise<ActionResult<CertificateView>> {
  const res = await attempt(() =>
    ospi<CertificateView>(`/api/v1/certificates/${encodeURIComponent(c.id)}`, { method: 'PATCH', body: { revisionFrom, revisionTo, version: c.version } })
  )
  if (res.ok) done(productId)
  return res
}

/** POST /certificates/{id}/withdraw. */
export async function withdrawCertificate(productId: string, id: string, reason: string): Promise<ActionResult<CertificateView>> {
  const res = await attempt(() => ospi<CertificateView>(`/api/v1/certificates/${encodeURIComponent(id)}/withdraw`, { method: 'POST', body: { reason } }))
  if (res.ok) done(productId)
  return res
}
