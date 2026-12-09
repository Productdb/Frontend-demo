import { cookies } from 'next/headers'
import { ospiBaseUrl } from '@/lib/ospi/config'
import { ACCESS_COOKIE } from '@/lib/ospi/session'

/** Download a document: OSPI needs the bearer token, which only the server has. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const token = (await cookies()).get(ACCESS_COOKIE)?.value
  if (!token) return new Response('Niet aangemeld', { status: 401 })

  const res = await fetch(`${ospiBaseUrl()}/api/v1/documents/${encodeURIComponent(id)}/content`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  })
  if (!res.ok || !res.body) return new Response('Document niet gevonden', { status: res.status === 403 ? 403 : 404 })

  const headers = new Headers()
  for (const h of ['content-type', 'content-length', 'content-disposition']) {
    const v = res.headers.get(h)
    if (v) headers.set(h, v)
  }
  headers.set('cache-control', 'private, no-store')
  headers.set('x-content-type-options', 'nosniff')
  return new Response(res.body, { status: 200, headers })
}
