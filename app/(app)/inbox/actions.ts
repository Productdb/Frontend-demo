'use server'

import { revalidatePath } from 'next/cache'
import { attempt } from '@/lib/ospi/actions'
import { ospi } from '@/lib/ospi/server'

const PROPOSAL_ACTIONS = ['review', 'accept', 'reject', 'withdraw'] as const
type ProposalAction = (typeof PROPOSAL_ACTIONS)[number]

export async function proposalAction(id: string, action: ProposalAction, reason?: string) {
  if (!PROPOSAL_ACTIONS.includes(action)) return { ok: false as const, error: 'Onbekende actie.' }
  const res = await attempt(() =>
    ospi(`/api/v1/data-proposals/${id}/${action}`, { method: 'POST', body: { reason: reason ?? null } })
  )
  revalidatePath('/inbox')
  return res
}

export async function markNotificationRead(id: string) {
  const res = await attempt(() => ospi(`/api/v1/companies/me/notifications/${id}/read`, { method: 'POST' }))
  revalidatePath('/inbox')
  return res
}
