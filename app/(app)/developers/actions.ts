'use server'

import { revalidatePath } from 'next/cache'
import { attempt, text, type ActionResult } from '@/lib/ospi/actions'
import { ospi } from '@/lib/ospi/server'
import type { CreatedApiKey, WebhookWithSecret } from '@/lib/ospi/types'

export type CreateKeyState = ActionResult<{ key: string; name: string }> | null

export async function createApiKey(_prev: CreateKeyState, form: FormData): Promise<CreateKeyState> {
  const name = text(form, 'name')
  const permissions = form.getAll('permissions').map(String)
  const expires = text(form, 'expiresAt')
  if (!name) return { ok: false, error: 'Geef de key een naam.' }
  if (permissions.length === 0) return { ok: false, error: 'Kies minstens één recht.' }
  const res = await attempt(() =>
    ospi<CreatedApiKey>('/api/v1/companies/me/api-keys', {
      method: 'POST',
      body: { name, permissions, expiresAt: expires ? new Date(`${expires}T23:59:59Z`).toISOString() : null },
    })
  )
  if (!res.ok) return res
  revalidatePath('/developers')
  return { ok: true, data: { key: res.data.key, name: res.data.apiKey.name } }
}

export async function revokeApiKey(id: string) {
  const res = await attempt(() => ospi(`/api/v1/companies/me/api-keys/${id}/revoke`, { method: 'POST' }))
  revalidatePath('/developers')
  return res
}

export type CreateWebhookState = ActionResult<{ secret: string; url: string }> | null

export async function createWebhook(_prev: CreateWebhookState, form: FormData): Promise<CreateWebhookState> {
  const url = text(form, 'url')
  if (!url || !url.startsWith('https://')) return { ok: false, error: 'Geef een https-URL.' }
  const res = await attempt(() =>
    ospi<WebhookWithSecret>('/api/v1/webhooks', {
      method: 'POST',
      body: { url, description: text(form, 'description'), eventTypes: form.getAll('eventTypes').map(String) },
    })
  )
  if (!res.ok) return res
  revalidatePath('/developers')
  return { ok: true, data: { secret: res.data.secret, url: res.data.url } }
}

export async function pingWebhook(id: string) {
  return attempt(() => ospi(`/api/v1/webhooks/${id}/ping`, { method: 'POST' }))
}

export async function deleteWebhook(id: string) {
  const res = await attempt(() => ospi(`/api/v1/webhooks/${id}`, { method: 'DELETE' }))
  revalidatePath('/developers')
  return res
}
