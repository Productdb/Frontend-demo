'use server'

import { revalidatePath } from 'next/cache'
import { attempt, text, type ActionResult } from '@/lib/ospi/actions'
import { ospi } from '@/lib/ospi/server'
import type { CompanyCodeView, CompanyView, MemberView } from '@/lib/ospi/types'

export type FormState = ActionResult<string> | null

export async function updateCompany(_prev: FormState, form: FormData): Promise<FormState> {
  const legalName = text(form, 'legalName')
  if (!legalName) return { ok: false, error: 'De juridische naam is verplicht.' }
  // An empty string clears an optional field at OSPI.
  const opt = (k: string) => (form.get(k) as string | null)?.trim() ?? ''
  const res = await attempt(() =>
    ospi<CompanyView>('/api/v1/companies/me', {
      method: 'PATCH',
      body: {
        legalName,
        tradeName: opt('tradeName'),
        vatNumber: opt('vatNumber'),
        website: opt('website'),
        listedInDirectory: form.get('listedInDirectory') === 'on',
      },
    })
  )
  if (!res.ok) return res
  revalidatePath('/', 'layout')
  return { ok: true, data: 'Bedrijfsprofiel bewaard.' }
}

export async function requestCompanyCode(_prev: FormState, form: FormData): Promise<FormState> {
  const code = text(form, 'code')?.toUpperCase() ?? null
  const res = await attempt(() => ospi<CompanyCodeView>('/api/v1/companies/me/company-codes', { method: 'POST', body: { code } }))
  if (!res.ok) return res
  revalidatePath('/settings')
  return { ok: true, data: `Bedrijfscode ${res.data.code} is van jou.` }
}

export async function addMember(_prev: FormState, form: FormData): Promise<FormState> {
  const email = text(form, 'email')
  const roleIds = form.getAll('roleIds').map(String)
  if (!email) return { ok: false, error: 'Geef een e-mailadres.' }
  if (roleIds.length === 0) return { ok: false, error: 'Kies minstens één rol.' }
  const res = await attempt(() =>
    ospi<MemberView>('/api/v1/companies/me/users', {
      method: 'POST',
      body: { email, roleIds, displayName: text(form, 'displayName'), password: text(form, 'password') },
    })
  )
  if (!res.ok) return res
  revalidatePath('/settings')
  return {
    ok: true,
    data:
      res.data.status === 'INVITED'
        ? `${email} heeft al een OSPI-account en is uitgenodigd; de persoon moet nog aanvaarden.`
        : `${email} is toegevoegd en kan meteen aanmelden.`,
  }
}

export async function setMemberStatus(userId: string, status: 'ACTIVE' | 'DISABLED') {
  const res = await attempt(() => ospi(`/api/v1/companies/me/users/${userId}`, { method: 'PATCH', body: { status } }))
  revalidatePath('/settings')
  return res
}

export async function setMemberRoles(userId: string, _prev: FormState, form: FormData): Promise<FormState> {
  const roleIds = form.getAll('roleIds').map(String)
  if (roleIds.length === 0) return { ok: false, error: 'Kies minstens één rol.' }
  const res = await attempt(() => ospi(`/api/v1/companies/me/users/${userId}`, { method: 'PATCH', body: { roleIds } }))
  if (!res.ok) return res
  revalidatePath('/settings')
  return { ok: true, data: 'Rollen bewaard.' }
}

export async function removeMember(userId: string) {
  const res = await attempt(() => ospi(`/api/v1/companies/me/users/${userId}`, { method: 'DELETE' }))
  revalidatePath('/settings')
  return res
}

export async function setRequireMfa(requireMfa: boolean) {
  const res = await attempt(() => ospi('/api/v1/companies/me/security', { method: 'PUT', body: { requireMfa } }))
  revalidatePath('/settings')
  return res
}
