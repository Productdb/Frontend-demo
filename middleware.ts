import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * MVP admin guard.
 *
 * Replace this with your real auth layer (JWT/session/NextAuth/Clerk/custom).
 * Demo-only: `/admin` routes require cookie `pdb_admin=1`.
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Allow setting the demo cookie.
  if (pathname === '/admin/enter') return NextResponse.next()

  if (pathname.startsWith('/admin')) {
    const isAdmin = req.cookies.get('pdb_admin')?.value === '1'
    if (!isAdmin) {
      const url = req.nextUrl.clone()
      url.pathname = '/admin/enter'
      url.searchParams.set('next', pathname)
      return NextResponse.redirect(url)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}
