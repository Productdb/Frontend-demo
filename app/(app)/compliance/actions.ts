'use server'

import { revalidatePath } from 'next/cache'
import { attempt } from '@/lib/ospi/actions'
import { ospi } from '@/lib/ospi/server'

export async function createPassport(productId: string) {
  const res = await attempt(() => ospi(`/api/v1/products/${productId}/passport`, { method: 'POST', body: {} }))
  revalidatePath('/compliance')
  return res
}

export async function publishPassport(productId: string) {
  const res = await attempt(() => ospi(`/api/v1/products/${productId}/passport/publish`, { method: 'POST' }))
  revalidatePath('/compliance')
  return res
}
