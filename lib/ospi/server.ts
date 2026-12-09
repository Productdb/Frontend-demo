import { cookies } from 'next/headers'
import { redirect, unstable_rethrow } from 'next/navigation'
import { ospiRequest, OspiError, type OspiRequest } from './client'
import { ACCESS_COOKIE } from './session'

/**
 * Call OSPI as the signed-in person, from a server component or server action.
 * proxy.ts has already refreshed the access token when needed; when OSPI still answers 401
 * the session is gone and we send the person to the login page.
 */
export async function ospi<T>(path: string, req: Omit<OspiRequest, 'token'> = {}): Promise<T> {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value
  if (!token) redirect('/login')
  try {
    return await ospiRequest<T>(path, { ...req, token })
  } catch (e) {
    if (e instanceof OspiError && e.status === 401) redirect('/login?expired=1')
    throw e
  }
}

/** Like ospi(), but returns null on 404 instead of throwing. */
export async function ospiOrNull<T>(path: string, req: Omit<OspiRequest, 'token'> = {}): Promise<T | null> {
  try {
    return await ospi<T>(path, req)
  } catch (e) {
    if (e instanceof OspiError && e.status === 404) return null
    throw e
  }
}

/**
 * For optional data on a page: the fallback when OSPI fails, but a redirect (session gone)
 * still goes through.
 */
export async function softly<T>(p: Promise<T>, fallback: T): Promise<T> {
  try {
    return await p
  } catch (e) {
    unstable_rethrow(e)
    return fallback
  }
}

export const FORBIDDEN = Symbol('forbidden')

/**
 * For a whole section of a page that needs a permission the person may lack
 * (e.g. webhooks:manage): FORBIDDEN on 403, so the page can say so instead of failing.
 */
export async function unlessForbidden<T>(p: Promise<T>): Promise<T | typeof FORBIDDEN> {
  try {
    return await p
  } catch (e) {
    if (e instanceof OspiError && e.status === 403) return FORBIDDEN
    throw e
  }
}
