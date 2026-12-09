import { ospi } from './server'
import type { EventFeed, OspiEvent } from './types'

/**
 * The newest events of the company. OSPI's feed is oldest first and keeps 30 days, so we
 * page forward (500 at a time, at most `maxPages`) and keep the tail.
 */
export async function newestEvents(keep = 200, maxPages = 10, type?: string): Promise<OspiEvent[]> {
  let after: number | undefined
  let all: OspiEvent[] = []
  for (let i = 0; i < maxPages; i++) {
    const page = await ospi<EventFeed>('/api/v1/events', { query: { after, limit: 500, type } })
    all = all.concat(page.data).slice(-keep)
    if (!page.nextAfter || page.data.length === 0) break
    after = page.nextAfter
  }
  return all.reverse()
}

const verbs: Record<string, string> = {
  created: 'aangemaakt',
  updated: 'gewijzigd',
  archived: 'gearchiveerd',
  deleted: 'verwijderd',
  published: 'gepubliceerd',
  suspended: 'opgeschort',
  restored: 'hersteld',
  removed: 'verwijderd',
  status_changed: 'status gewijzigd',
}

const nouns: Record<string, string> = {
  product: 'Product',
  dpp: 'Paspoort',
  passport: 'Paspoort',
  document: 'Document',
  company: 'Bedrijf',
  partner: 'Partner',
  webhook: 'Webhook',
}

const labels: Record<string, string> = {
  'identification.issued': 'OSPI-code uitgegeven',
  'product.revision.created': 'Productrevisie aangemaakt',
  'product.revision.published': 'Productrevisie gepubliceerd',
  'dpp.created': 'Paspoort aangemaakt',
  'dpp.published': 'Paspoort gepubliceerd',
  'dpp.suspended': 'Paspoort opgeschort',
  'dpp.restored': 'Paspoort hersteld',
  'document.uploaded': 'Document opgeladen',
  'document.updated': 'Document gewijzigd',
  'document.removed': 'Document verwijderd',
  'company.updated': 'Bedrijfsprofiel gewijzigd',
  'connection.requested': 'Partnerverbinding aangevraagd',
  'connection.accepted': 'Partnerverbinding aanvaard',
  'connection.rejected': 'Partnerverbinding geweigerd',
  'connection.withdrawn': 'Partnerverzoek ingetrokken',
  'connection.suspended': 'Partnerverbinding gepauzeerd',
  'connection.resumed': 'Partnerverbinding hervat',
  'connection.terminated': 'Partnerverbinding beëindigd',
  'safety_notice.published': 'Veiligheidsmelding gepubliceerd',
  'batch.created': 'Batch aangemaakt',
  'shipment.sent': 'Zending verstuurd',
  'shipment.received': 'Zending ontvangen',
  'user.signed_in': 'Aangemeld',
  'user.mfa_changed': 'Tweestapsaanmelding gewijzigd',
  'session.reuse_detected': 'Hergebruikte sessie geblokkeerd',
  'company.security_changed': 'Beveiligingsinstelling gewijzigd',
  'member.added': 'Gebruiker toegevoegd',
  'member.updated': 'Gebruiker gewijzigd',
  'member.removed': 'Gebruiker verwijderd',
  'member.joined': 'Uitnodiging aanvaard',
  'member.declined': 'Uitnodiging geweigerd',
  'api_key.created': 'API-key aangemaakt',
  'api_key.revoked': 'API-key ingetrokken',
  'company_code.requested': 'Bedrijfscode aangevraagd',
  'company_code.retired': 'Bedrijfscode stopgezet',
}

const mfaChanges: Record<string, string> = {
  ENABLED: 'aangezet',
  DISABLED: 'uitgezet',
  RECOVERY_CODES_RENEWED: 'nieuwe herstelcodes',
}

/** "product.created" → "Product aangemaakt"; unknown types stay as they are. */
export function describeEvent(type: string): string {
  if (labels[type]) return labels[type]
  const [noun, ...rest] = type.split('.')
  const verb = rest.join('.')
  if (nouns[noun] && verbs[verb]) return `${nouns[noun]} ${verbs[verb]}`
  return type
}

/** A readable name for what the event is about, when its data carries one. */
export function eventSubject(e: OspiEvent): string | null {
  const d = e.data as Record<string, unknown> | null | undefined
  if (!d || typeof d !== 'object') return null
  if (e.type === 'user.mfa_changed' && typeof d.change === 'string') return mfaChanges[d.change] ?? d.change
  if (e.type === 'company.security_changed' && typeof d.requireMfa === 'boolean')
    return d.requireMfa ? 'Tweestapsaanmelding verplicht' : 'Tweestapsaanmelding niet meer verplicht'
  if (e.type === 'user.signed_in') return d.mfa ? 'met tweestapsaanmelding' : null
  const name = d.name ?? d.title ?? d.legalName ?? d.displayName ?? d.code
  const code = d.ospiId ?? d.ospiCode ?? d.email ?? (typeof d.prefix === 'string' ? `${d.prefix}…` : null)
  return [name, code].filter(v => typeof v === 'string' && v).join(' · ') || null
}

export function eventLink(e: OspiEvent): string | null {
  const r = e.subject ?? e.resource
  if (!r?.id) return null
  if (r.type === 'product') return `/products/${r.id}`
  if (r.type === 'document') return '/documents'
  if (r.type === 'passport') return '/compliance'
  if (r.type === 'member' || r.type === 'company_code' || r.type === 'company') return '/settings'
  if (r.type === 'api_key') return '/developers'
  return null
}
