'use client'

import * as React from 'react'
import { inputCls, Notice, primaryBtn, secondaryBtn } from '@/components/ui/kit'
import type { CompanyView, RoleView } from '@/lib/ospi/types'
import { addMember, requestCompanyCode, setMemberRoles, updateCompany, type FormState } from './actions'

function Result({ state }: { state: FormState }) {
  if (!state) return null
  return state.ok ? <Notice tone="success">{state.data}</Notice> : <Notice tone="error">{state.error}</Notice>
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{label}</span>
      {children}
    </label>
  )
}

export function CompanyForm({ company, canEdit }: { company: CompanyView; canEdit: boolean }) {
  const [state, action, pending] = React.useActionState<FormState, FormData>(updateCompany, null)
  return (
    <form action={action} className="space-y-3">
      <Result state={state} />
      <fieldset disabled={!canEdit} className="grid gap-3 md:grid-cols-2">
        <Field label="Juridische naam">
          <input name="legalName" defaultValue={company.legalName} required className={inputCls} />
        </Field>
        <Field label="Handelsnaam">
          <input name="tradeName" defaultValue={company.tradeName ?? ''} className={inputCls} />
        </Field>
        <Field label="Btw-nummer">
          <input name="vatNumber" defaultValue={company.vatNumber ?? ''} className={inputCls} placeholder="BE0123456789" />
        </Field>
        <Field label="Website">
          <input name="website" defaultValue={company.website ?? ''} className={inputCls} placeholder="https://" />
        </Field>
        <label className="flex items-center gap-2 text-sm md:col-span-2">
          <input type="checkbox" name="listedInDirectory" defaultChecked={company.listedInDirectory} />
          Vindbaar in de OSPI-bedrijvengids (andere bedrijven kunnen een verbinding aanvragen)
        </label>
      </fieldset>
      {canEdit && (
        <button type="submit" disabled={pending} className={primaryBtn}>
          {pending ? 'Bewaren…' : 'Bewaren'}
        </button>
      )}
    </form>
  )
}

export function CompanyCodeForm() {
  const [state, action, pending] = React.useActionState<FormState, FormData>(requestCompanyCode, null)
  return (
    <form action={action} className="space-y-2">
      <Result state={state} />
      <div className="flex gap-2">
        <input name="code" maxLength={12} pattern="[A-Za-z0-9]{1,12}" className={inputCls} placeholder="Eigen keuze (leeg: OSPI kiest)" />
        <button type="submit" disabled={pending} className={`${primaryBtn} shrink-0`}>
          {pending ? '…' : 'Aanvragen'}
        </button>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">1 tot 12 tekens, A-Z en 0-9. Een bedrijfscode kan een jaarabonnement hebben.</p>
    </form>
  )
}

function RoleChecks({ roles, selected }: { roles: RoleView[]; selected?: string[] }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1">
      {roles.map(r => (
        <label key={r.id} className="flex items-center gap-1.5 text-sm" title={r.permissions.join(', ')}>
          <input type="checkbox" name="roleIds" value={r.id} defaultChecked={selected?.includes(r.name)} />
          {r.name}
        </label>
      ))}
    </div>
  )
}

export function AddMemberForm({ roles }: { roles: RoleView[] }) {
  const [state, action, pending] = React.useActionState<FormState, FormData>(addMember, null)
  const ref = React.useRef<HTMLFormElement>(null)
  React.useEffect(() => {
    if (state?.ok) ref.current?.reset()
  }, [state])
  return (
    <form ref={ref} action={action} className="space-y-3">
      <Result state={state} />
      <div className="grid gap-3 md:grid-cols-3">
        <input name="email" type="email" required className={inputCls} placeholder="naam@bedrijf.be" />
        <input name="displayName" className={inputCls} placeholder="Naam (nieuw account)" />
        <input name="password" type="password" autoComplete="new-password" className={inputCls} placeholder="Startwachtwoord (nieuw account)" />
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Heeft de persoon al een OSPI-account, dan krijgt die een uitnodiging en vul je naam en wachtwoord niet in.
      </p>
      <RoleChecks roles={roles} selected={['Viewer']} />
      <button type="submit" disabled={pending} className={primaryBtn}>
        {pending ? 'Toevoegen…' : 'Persoon toevoegen'}
      </button>
    </form>
  )
}

export function MemberRolesForm({ userId, roles, current }: { userId: string; roles: RoleView[]; current: string[] }) {
  const [state, action, pending] = React.useActionState<FormState, FormData>(setMemberRoles.bind(null, userId), null)
  return (
    <form action={action} className="mt-2 space-y-2">
      <RoleChecks roles={roles} selected={current} />
      <div className="flex items-center gap-2">
        <button type="submit" disabled={pending} className={secondaryBtn}>
          {pending ? '…' : 'Rollen bewaren'}
        </button>
        {state && (state.ok ? <span className="text-xs text-emerald-700">{state.data}</span> : <span className="text-xs text-rose-700">{state.error}</span>)}
      </div>
    </form>
  )
}
