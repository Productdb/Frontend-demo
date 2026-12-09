'use server'

import { revalidatePath } from 'next/cache'
import { attempt } from '@/lib/ospi/actions'
import { ospi } from '@/lib/ospi/server'

export async function endSession(id: string) {
  const res = await attempt(() => ospi(`/api/v1/auth/sessions/${id}`, { method: 'DELETE' }))
  revalidatePath('/audit')
  return res
}
