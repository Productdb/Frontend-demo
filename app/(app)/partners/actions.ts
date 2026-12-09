'use server'

import { revalidatePath } from 'next/cache'
import { attempt, text, type ActionResult } from '@/lib/ospi/actions'
import { ospi } from '@/lib/ospi/server'
import type { InvitationCreated, PartnerAction, PartnerConnectionView } from '@/lib/ospi/types'

const ACTIONS: PartnerAction[] = ['ACCEPT', 'REJECT', 'WITHDRAW', 'SUSPEND', 'RESUME', 'TERMINATE']

export async function partnerAction(id: string, action: PartnerAction, reason?: string) {
  if (!ACTIONS.includes(action)) return { ok: false as const, error: 'Onbekende actie.' }
  const res = await attempt(() =>
    ospi(`/api/v1/partners/${id}/${action.toLowerCase()}`, { method: 'POST', body: { reason: reason ?? null } })
  )
  revalidatePath('/partners')
  revalidatePath(`/partners/${id}`)
  return res
}

export type RequestState = ActionResult<{ name: string }> | null

export async function requestConnection(_prev: RequestState, form: FormData): Promise<RequestState> {
  const businessId = text(form, 'businessId')
  const ourSide = text(form, 'ourSide')
  if (!businessId) return { ok: false, error: 'Geef het OSPI business id van het bedrijf.' }
  const res = await attempt(() =>
    ospi<PartnerConnectionView>('/api/v1/partners', {
      method: 'POST',
      body: { businessId, ourSide, message: text(form, 'message') },
    })
  )
  if (!res.ok) return res
  revalidatePath('/partners')
  return { ok: true, data: { name: res.data.partner.name } }
}

export type InviteState = ActionResult<{ email: string; inviteUrl: string; emailQueued: boolean }> | null

export async function invitePartner(_prev: InviteState, form: FormData): Promise<InviteState> {
  const email = text(form, 'email')
  if (!email) return { ok: false, error: 'Geef een e-mailadres.' }
  const res = await attempt(() =>
    ospi<InvitationCreated>('/api/v1/partners/invitations', {
      method: 'POST',
      body: { email, ourSide: text(form, 'ourSide'), message: text(form, 'message') },
    })
  )
  if (!res.ok) return res
  revalidatePath('/partners')
  return { ok: true, data: { email, inviteUrl: res.data.inviteUrl, emailQueued: res.data.emailQueued } }
}

export async function revokeInvitation(id: string) {
  const res = await attempt(() => ospi(`/api/v1/partners/invitations/${id}/revoke`, { method: 'POST' }))
  revalidatePath('/partners')
  return res
}
