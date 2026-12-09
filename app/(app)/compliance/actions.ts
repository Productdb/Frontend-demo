'use server'

import { revalidatePath } from 'next/cache'
import { unstable_rethrow } from 'next/navigation'
import { OspiError } from '@/lib/ospi/client'
import { attempt } from '@/lib/ospi/actions'
import { ospi } from '@/lib/ospi/server'

export async function createPassport(productId: string) {
  const res = await attempt(() => ospi(`/api/v1/products/${productId}/passport`, { method: 'POST', body: {} }))
  revalidatePath('/compliance')
  revalidatePath(`/compliance/${productId}`)
  return res
}

export async function publishPassport(productId: string) {
  const res = await attempt(() => ospi(`/api/v1/products/${productId}/passport/publish`, { method: 'POST' }))
  revalidatePath('/compliance')
  revalidatePath(`/compliance/${productId}`)
  return res
}

export type DraftIssue = { path: string; message: string }
export type SaveResult = { ok: true } | { ok: false; error: string; issues?: DraftIssue[] }

/** Saves the changed fields of the draft (a field sent as null is cleared). */
export async function saveDraft(productId: string, data: Record<string, Record<string, unknown>>): Promise<SaveResult> {
  try {
    await ospi(`/api/v1/products/${productId}/passport/draft`, { method: 'PATCH', body: { data } })
  } catch (e) {
    unstable_rethrow(e)
    if (e instanceof OspiError && e.code === 'INVALID_PASSPORT_DATA' && Array.isArray(e.details)) {
      return { ok: false, error: 'Sommige waarden passen niet in het profiel; er is niets bewaard.', issues: e.details as DraftIssue[] }
    }
    const res = await attempt(() => Promise.reject(e))
    return res.ok ? { ok: true } : res
  }
  revalidatePath('/compliance')
  revalidatePath(`/compliance/${productId}`)
  return { ok: true }
}

export async function discardDraft(productId: string) {
  const res = await attempt(() => ospi(`/api/v1/products/${productId}/passport/draft`, { method: 'DELETE' }))
  revalidatePath('/compliance')
  revalidatePath(`/compliance/${productId}`)
  return res
}
