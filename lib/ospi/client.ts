import { ospiBaseUrl } from './config'
import type { OspiErrorBody } from './types'

export class OspiError extends Error {
  status: number
  code: string
  field?: string | null
  requestId?: string | null
  details?: unknown

  constructor(status: number, body: OspiErrorBody | null) {
    super(body?.message || `OSPI API answered ${status}`)
    this.name = 'OspiError'
    this.status = status
    this.code = body?.code || `HTTP_${status}`
    this.field = body?.field
    this.requestId = body?.requestId
    this.details = body?.details
  }
}

export type OspiRequest = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  token?: string
  query?: Record<string, string | number | boolean | undefined | null>
  body?: unknown
  /** Multipart body (file uploads). Takes the place of `body`. */
  form?: FormData
  /** Sent as Idempotency-Key so a retried write never runs twice (ADR-R015). */
  idempotencyKey?: string
}

/**
 * One call to the OSPI API. Low level: no cookies, no redirects. Usable from proxy.ts
 * (where next/headers is not available) as well as from server code.
 */
export async function ospiRequest<T>(path: string, req: OspiRequest = {}): Promise<T> {
  const url = new URL(ospiBaseUrl() + path)
  for (const [k, v] of Object.entries(req.query || {})) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v))
  }

  const headers: Record<string, string> = { Accept: 'application/json' }
  if (req.token) headers.Authorization = `Bearer ${req.token}`
  if (req.body !== undefined && !req.form) headers['Content-Type'] = 'application/json'
  if (req.idempotencyKey) headers['Idempotency-Key'] = req.idempotencyKey

  const res = await fetch(url, {
    method: req.method || 'GET',
    headers,
    body: req.form ?? (req.body !== undefined ? JSON.stringify(req.body) : undefined),
    cache: 'no-store',
  })

  if (res.status === 204) return undefined as T

  const text = await res.text()
  let json: unknown = null
  try {
    json = text ? JSON.parse(text) : null
  } catch {
    json = null
  }

  if (!res.ok) {
    const err = (json as { error?: OspiErrorBody } | null)?.error ?? null
    throw new OspiError(res.status, err)
  }
  return json as T
}
