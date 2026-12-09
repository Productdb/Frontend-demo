'use client'

import * as React from 'react'
import { login, type LoginState } from '@/app/actions/session'

const inputCls =
  'w-full rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2.5 text-sm outline-none focus:border-brand-300 dark:border-slate-800/70 dark:bg-slate-900/30'

export function LoginForm({ next, notice }: { next: string; notice?: string }) {
  const [state, action, pending] = React.useActionState<LoginState, FormData>(login, { step: 'credentials' })

  return (
    <form action={action} className="mt-6 space-y-3">
      <input type="hidden" name="next" value={next} />

      {notice && !state.error && (
        <p className="rounded-xl2 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">{notice}</p>
      )}
      {state.error && (
        <p role="alert" className="rounded-xl2 bg-rose-50 px-3 py-2 text-sm text-rose-800 dark:bg-rose-500/10 dark:text-rose-200">
          {state.error}
        </p>
      )}

      {state.step === 'credentials' ? (
        <>
          <input type="hidden" name="step" value="credentials" />
          <input
            name="email"
            type="email"
            autoComplete="username"
            required
            defaultValue={state.email}
            className={inputCls}
            placeholder="E-mail"
          />
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className={inputCls}
            placeholder="Wachtwoord"
          />
        </>
      ) : (
        <>
          <input type="hidden" name="step" value="mfa" />
          <input type="hidden" name="challengeToken" value={state.challengeToken} />
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Geef de code uit je authenticator-app (of een herstelcode).
          </p>
          <input
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            required
            className={inputCls}
            placeholder="123456"
          />
        </>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full justify-center rounded-xl2 bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
      >
        {pending ? 'Bezig…' : state.step === 'mfa' ? 'Bevestigen' : 'Aanmelden'}
      </button>
    </form>
  )
}
