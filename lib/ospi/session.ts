import type { AuthResponse } from './types'

/**
 * ProductDB keeps the OSPI session in three httpOnly cookies. The browser's JavaScript never
 * sees the tokens; only server code (server components, server actions, proxy.ts) reads them.
 */
export const ACCESS_COOKIE = 'pdb_at'
export const REFRESH_COOKIE = 'pdb_rt'
export const EXPIRES_COOKIE = 'pdb_exp'

/** OSPI keeps a session 30 days by default (SESSION_TTL_DAYS); the refresh cookie lives as long. */
const REFRESH_MAX_AGE = 60 * 60 * 24 * 30

/** Refresh this many seconds before the access token runs out. */
export const REFRESH_MARGIN_SECONDS = 30

export type CookieSpec = {
  name: string
  value: string
  options: {
    httpOnly: boolean
    secure: boolean
    sameSite: 'lax'
    path: string
    maxAge: number
  }
}

function base(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge,
  }
}

export function sessionCookies(auth: AuthResponse, now = Date.now()): CookieSpec[] {
  const expiresAt = now + auth.expiresIn * 1000
  return [
    { name: ACCESS_COOKIE, value: auth.accessToken, options: base(auth.expiresIn) },
    { name: REFRESH_COOKIE, value: auth.refreshToken, options: base(REFRESH_MAX_AGE) },
    { name: EXPIRES_COOKIE, value: String(expiresAt), options: base(REFRESH_MAX_AGE) },
  ]
}

export function clearedSessionCookies(): CookieSpec[] {
  return [ACCESS_COOKIE, REFRESH_COOKIE, EXPIRES_COOKIE].map(name => ({ name, value: '', options: base(0) }))
}

/** True when the access token is missing or (almost) expired. */
export function needsRefresh(access: string | undefined, expires: string | undefined, now = Date.now()): boolean {
  if (!access) return true
  const exp = Number(expires)
  if (!Number.isFinite(exp)) return true
  return exp - now < REFRESH_MARGIN_SECONDS * 1000
}
