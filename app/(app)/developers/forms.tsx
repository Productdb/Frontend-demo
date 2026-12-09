'use client'

import * as React from 'react'
import { inputCls, Notice, primaryBtn } from '@/components/ui/kit'
import { createApiKey, createWebhook, type CreateKeyState, type CreateWebhookState } from './actions'

function Secret({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = React.useState(false)
  return (
    <Notice tone="success">
      <p className="font-semibold">{label}</p>
      <p className="mt-1">Je ziet dit maar één keer. Bewaar het nu veilig.</p>
      <div className="mt-2 flex items-center gap-2">
        <code className="block flex-1 overflow-x-auto rounded-lg bg-white/80 px-2 py-1 text-xs text-slate-800 dark:bg-slate-950/60 dark:text-slate-100">{value}</code>
        <button
          type="button"
          className="text-xs font-semibold underline"
          onClick={() => navigator.clipboard?.writeText(value).then(() => setCopied(true))}
        >
          {copied ? 'Gekopieerd' : 'Kopieer'}
        </button>
      </div>
    </Notice>
  )
}

export function CreateApiKeyForm({ permissions }: { permissions: string[] }) {
  const [state, action, pending] = React.useActionState<CreateKeyState, FormData>(createApiKey, null)
  return (
    <form action={action} className="space-y-3">
      {state?.ok === false && <Notice tone="error">{state.error}</Notice>}
      {state?.ok && <Secret label={`API-key "${state.data.name}" aangemaakt`} value={state.data.key} />}
      <div className="grid gap-3 md:grid-cols-2">
        <input name="name" required className={inputCls} placeholder="Naam, bv. ERP-koppeling" />
        <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <span className="shrink-0">Vervalt op</span>
          <input name="expiresAt" type="date" className={inputCls} />
        </label>
      </div>
      <fieldset>
        <legend className="text-xs font-semibold text-slate-600 dark:text-slate-300">Rechten (een deel van de jouwe)</legend>
        <div className="mt-2 grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
          {permissions.map(p => (
            <label key={p} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="permissions" value={p} defaultChecked={p.endsWith(':read')} />
              <code className="text-xs">{p}</code>
            </label>
          ))}
        </div>
      </fieldset>
      <button type="submit" disabled={pending} className={primaryBtn}>
        {pending ? 'Aanmaken…' : 'API-key aanmaken'}
      </button>
    </form>
  )
}

export function CreateWebhookForm({ eventTypes }: { eventTypes: string[] }) {
  const [state, action, pending] = React.useActionState<CreateWebhookState, FormData>(createWebhook, null)
  return (
    <form action={action} className="space-y-3">
      {state?.ok === false && <Notice tone="error">{state.error}</Notice>}
      {state?.ok && <Secret label={`Webhook voor ${state.data.url} aangemaakt. Signing secret:`} value={state.data.secret} />}
      <div className="grid gap-3 md:grid-cols-2">
        <input name="url" type="url" required pattern="https://.*" className={inputCls} placeholder="https://jouw-server.be/ospi-webhook" />
        <input name="description" className={inputCls} placeholder="Omschrijving (optioneel)" />
      </div>
      <details>
        <summary className="cursor-pointer text-xs font-semibold text-slate-600 dark:text-slate-300">
          Events (niets aangevinkt = alle events)
        </summary>
        <div className="mt-2 grid max-h-56 gap-1 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
          {eventTypes.map(t => (
            <label key={t} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="eventTypes" value={t} />
              <code className="text-xs">{t}</code>
            </label>
          ))}
        </div>
      </details>
      <button type="submit" disabled={pending} className={primaryBtn}>
        {pending ? 'Aanmaken…' : 'Webhook toevoegen'}
      </button>
    </form>
  )
}
