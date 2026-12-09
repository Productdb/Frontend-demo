import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { ospiRequest } from '@/lib/ospi/client'
import type { AuthResponse } from '@/lib/ospi/types'
import {
  ACCESS_COOKIE,
  EXPIRES_COOKIE,
  REFRESH_COOKIE,
  clearedSessionCookies,
  needsRefresh,
  sessionCookies,
  type CookieSpec,
} from '@/lib/ospi/session'

/**
 * Next.js 16 proxy (formerly middleware).
 *
 * 1. App pages need an OSPI session. Without one: to /login.
 * 2. When the access token is (almost) expired, trade the refresh token for a new pair here,
 *    so server components always get a working token.
 * 3. /admin keeps the demo guard (cookie pdb_admin=1) until platform admin moves to the
 *    OSPI admin portal.
 */

const PUBLIC_PATHS = ['/login']

// OSPI refresh tokens work once; presenting one twice ends the session. Parallel requests
// (prefetches) arriving with the same refresh token share one refresh call.
const inflight = new Map<string, Promise<AuthResponse | null>>()

function refreshOnce(refreshToken: string): Promise<AuthResponse | null> {
  let p = inflight.get(refreshToken)
  if (!p) {
    p = ospiRequest<AuthResponse>('/api/v1/auth/refresh', { method: 'POST', body: { refreshToken } }).catch(
      () => null
    )
    inflight.set(refreshToken, p)
    setTimeout(() => inflight.delete(refreshToken), 15_000)
  }
  return p
}

function withCookies(res: NextResponse, specs: CookieSpec[]) {
  for (const c of specs) res.cookies.set(c.name, c.value, c.options)
  return res
}

function toLogin(req: NextRequest, expired: boolean) {
  const url = req.nextUrl.clone()
  url.pathname = '/login'
  url.search = ''
  if (req.nextUrl.pathname !== '/') url.searchParams.set('next', req.nextUrl.pathname + req.nextUrl.search)
  if (expired) url.searchParams.set('expired', '1')
  return withCookies(NextResponse.redirect(url), clearedSessionCookies())
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl

  if (pathname.startsWith('/admin')) {
    if (pathname === '/admin/enter') return NextResponse.next()
    const isAdmin = req.cookies.get('pdb_admin')?.value === '1'
    if (!isAdmin) {
      const url = req.nextUrl.clone()
      url.pathname = '/admin/enter'
      url.searchParams.set('next', pathname)
      return NextResponse.redirect(url)
    }
    return NextResponse.next()
  }

  if (PUBLIC_PATHS.some(p => pathname === p || pathname.startsWith(p + '/'))) return NextResponse.next()

  const access = req.cookies.get(ACCESS_COOKIE)?.value
  const expires = req.cookies.get(EXPIRES_COOKIE)?.value
  if (!needsRefresh(access, expires)) return NextResponse.next()

  const refreshToken = req.cookies.get(REFRESH_COOKIE)?.value
  if (!refreshToken) return toLogin(req, false)

  const auth = await refreshOnce(refreshToken)
  if (!auth) return toLogin(req, true)

  const specs = sessionCookies(auth)

  // Pass the new tokens on to this request's server components as well as to the browser.
  const headers = new Headers(req.headers)
  const jar = new Map(req.cookies.getAll().map(c => [c.name, c.value]))
  for (const c of specs) jar.set(c.name, c.value)
  headers.set(
    'cookie',
    Array.from(jar, ([k, v]) => `${k}=${encodeURIComponent(v)}`).join('; ')
  )

  return withCookies(NextResponse.next({ request: { headers } }), specs)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|brand/|api/health).*)'],
}
