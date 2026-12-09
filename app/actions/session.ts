'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { ospiRequest, OspiError } from '@/lib/ospi/client'
import { ACCESS_COOKIE, clearedSessionCookies, sessionCookies } from '@/lib/ospi/session'
import { isMfaChallenge, type AuthResponse, type LoginResult } from '@/lib/ospi/types'

export type LoginState =
  | { step: 'credentials'; error?: string; email?: string }
  | { step: 'mfa'; challengeToken: string; error?: string }

function safeNext(raw: FormDataEntryValue | null): string {
  const next = typeof raw === 'string' ? raw : ''
  // Only same-site paths: never redirect to another host after sign-in.
  return next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard'
}

async function storeSession(auth: AuthResponse) {
  const jar = await cookies()
  for (const c of sessionCookies(auth)) jar.set(c.name, c.value, c.options)
}

function message(e: unknown): string {
  if (e instanceof OspiError) {
    if (e.status === 429) return 'Te veel pogingen. Wacht even en probeer opnieuw.'
    if (e.code === 'INVALID_CREDENTIALS' || e.status === 401) return 'E-mail of wachtwoord klopt niet.'
    return e.message
  }
  return 'OSPI is niet bereikbaar. Probeer later opnieuw.'
}

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const next = safeNext(form.get('next'))

  if (form.get('step') === 'mfa') {
    const challengeToken = String(form.get('challengeToken') || '')
    const code = String(form.get('code') || '').trim()
    let auth: AuthResponse
    try {
      auth = await ospiRequest<AuthResponse>('/api/v1/auth/mfa/verify', {
        method: 'POST',
        body: { challengeToken, code },
      })
    } catch (e) {
      if (e instanceof OspiError && e.code === 'MFA_CHALLENGE_INVALID') {
        return { step: 'credentials', error: 'De aanmelding is verlopen. Meld opnieuw aan.' }
      }
      if (e instanceof OspiError && e.code === 'INVALID_MFA_CODE') {
        return { step: 'mfa', challengeToken, error: 'Code klopt niet.' }
      }
      return { step: 'mfa', challengeToken, error: message(e) }
    }
    await storeSession(auth)
    redirect(next)
  }

  const email = String(form.get('email') || '').trim()
  const password = String(form.get('password') || '')
  if (!email || !password) return { step: 'credentials', email, error: 'Vul e-mail en wachtwoord in.' }

  let result: LoginResult
  try {
    result = await ospiRequest<LoginResult>('/api/v1/auth/login', { method: 'POST', body: { email, password } })
  } catch (e) {
    return { step: 'credentials', email, error: message(e) }
  }

  if (isMfaChallenge(result)) return { step: 'mfa', challengeToken: result.challengeToken }

  await storeSession(result)
  redirect(next)
}

export async function logout() {
  const jar = await cookies()
  const token = jar.get(ACCESS_COOKIE)?.value
  if (token) {
    // End the session at OSPI too, so the refresh token stops working at once.
    await ospiRequest('/api/v1/auth/logout', { method: 'POST', token }).catch(() => undefined)
  }
  for (const c of clearedSessionCookies()) jar.set(c.name, c.value, c.options)
  redirect('/login')
}

export async function switchCompany(companyId: string) {
  const jar = await cookies()
  const token = jar.get(ACCESS_COOKIE)?.value
  if (!token) redirect('/login')
  const auth = await ospiRequest<AuthResponse>('/api/v1/auth/switch-company', {
    method: 'POST',
    token,
    body: { companyId },
  })
  await storeSession(auth)
  redirect('/dashboard')
}
