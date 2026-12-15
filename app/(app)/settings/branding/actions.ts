'use server'

import { revalidatePath } from 'next/cache'
import { attempt, text, type ActionResult } from '@/lib/ospi/actions'
import { ospi } from '@/lib/ospi/server'
import type { BrandingView, DocumentView } from '@/lib/ospi/types'

export type BrandingState = ActionResult<string> | null

/**
 * Save the passport-page branding. A new logo file is uploaded first as a PUBLIC image of the
 * company (OSPI needs a public link to show it), then the branding points to it.
 */
export async function saveBranding(_prev: BrandingState, form: FormData): Promise<BrandingState> {
  let logoDocumentId = text(form, 'logoDocumentId')
  const file = form.get('logo')
  if (file instanceof File && file.size > 0) {
    const out = new FormData()
    out.set('file', file, file.name)
    out.set('kind', 'IMAGE')
    out.set('audience', 'PUBLIC')
    out.set('title', 'Logo')
    const up = await attempt(() => ospi<DocumentView>('/api/v1/documents', { method: 'POST', form: out }))
    if (!up.ok) return up
    logoDocumentId = up.data.id
  }
  if (form.get('removeLogo') === 'on') logoDocumentId = null
  const res = await attempt(() =>
    ospi<BrandingView>('/api/v1/companies/me/branding', {
      method: 'PUT',
      body: {
        displayName: text(form, 'displayName'),
        logoDocumentId,
        primaryColor: text(form, 'primaryColor'),
        accentColor: text(form, 'accentColor'),
        headerStyle: text(form, 'headerStyle'),
        websiteUrl: text(form, 'websiteUrl'),
        supportEmail: text(form, 'supportEmail'),
        supportPhone: text(form, 'supportPhone'),
        supportUrl: text(form, 'supportUrl'),
        footerText: text(form, 'footerText'),
      },
    })
  )
  if (!res.ok) return res
  revalidatePath('/settings/branding')
  return { ok: true, data: 'Huisstijl bewaard. Je paspoortpagina’s tonen ze binnen een minuut.' }
}
