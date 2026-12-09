'use client'

import * as React from 'react'
import { inputCls, Notice, primaryBtn } from '@/components/ui/kit'
import { invitePartner, requestConnection, type InviteState, type RequestState } from './actions'

function SideSelect() {
  return (
    <select name="ourSide" defaultValue="SUPPLIER" className={inputCls}>
      <option value="SUPPLIER">Wij leveren aan hen (zij zijn klant)</option>
      <option value="CUSTOMER">Wij kopen bij hen (zij zijn leverancier)</option>
    </select>
  )
}

export function RequestConnectionForm() {
  const [state, action, pending] = React.useActionState<RequestState, FormData>(requestConnection, null)
  return (
    <form action={action} className="space-y-3">
      {state?.ok === false && <Notice tone="error">{state.error}</Notice>}
      {state?.ok && <Notice tone="success">Verzoek verstuurd naar {state.data.name}.</Notice>}
      <div className="grid gap-3 md:grid-cols-2">
        <input name="businessId" required className={inputCls} placeholder="OSPI business id (OC…)" />
        <SideSelect />
        <input name="message" className={`${inputCls} md:col-span-2`} placeholder="Bericht (optioneel)" />
      </div>
      <button type="submit" disabled={pending} className={primaryBtn}>
        {pending ? 'Versturen…' : 'Verbinding aanvragen'}
      </button>
    </form>
  )
}

export function InviteForm() {
  const [state, action, pending] = React.useActionState<InviteState, FormData>(invitePartner, null)
  return (
    <form action={action} className="space-y-3">
      {state?.ok === false && <Notice tone="error">{state.error}</Notice>}
      {state?.ok && (
        <Notice tone="success">
          Uitnodiging voor {state.data.email} aangemaakt{state.data.emailQueued ? ' en per e-mail verstuurd' : ''}. Link (alleen nu
          zichtbaar): <code className="break-all text-xs">{state.data.inviteUrl}</code>
        </Notice>
      )}
      <div className="grid gap-3 md:grid-cols-2">
        <input name="email" type="email" required className={inputCls} placeholder="contact@bedrijf.be" />
        <SideSelect />
        <input name="message" className={`${inputCls} md:col-span-2`} placeholder="Bericht (optioneel)" />
      </div>
      <button type="submit" disabled={pending} className={primaryBtn}>
        {pending ? 'Uitnodigen…' : 'Uitnodigen'}
      </button>
    </form>
  )
}
