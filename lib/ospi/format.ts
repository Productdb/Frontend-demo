import type { ProductStatus, ProductView } from './types'

export const statusLabels: Record<ProductStatus, string> = {
  CONCEPT: 'Concept',
  ACTIVE: 'Actief',
  END_OF_LIFE: 'End of life',
}

export function statusLabel(s: ProductStatus | string): string {
  return statusLabels[s as ProductStatus] ?? s
}

export function categoryName(p: Pick<ProductView, 'categoryCode' | 'categoryNames'>): string {
  const n = p.categoryNames
  return (n && (n.nl || n.en || Object.values(n)[0])) || p.categoryCode
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('nl-BE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Brussels' })
}

export const partnerStatus: Record<string, { label: string; tone: 'neutral' | 'brand' | 'good' | 'warn' | 'crit' }> = {
  PENDING: { label: 'In afwachting', tone: 'warn' },
  ACTIVE: { label: 'Actief', tone: 'good' },
  SUSPENDED: { label: 'Gepauzeerd', tone: 'warn' },
  REJECTED: { label: 'Geweigerd', tone: 'crit' },
  WITHDRAWN: { label: 'Ingetrokken', tone: 'neutral' },
  TERMINATED: { label: 'Beëindigd', tone: 'neutral' },
  ACCEPTED: { label: 'Aanvaard', tone: 'good' },
  REVOKED: { label: 'Ingetrokken', tone: 'neutral' },
  EXPIRED: { label: 'Verlopen', tone: 'neutral' },
  IN_REVIEW: { label: 'In behandeling', tone: 'brand' },
}

export function statusBadge(s: string) {
  return partnerStatus[s] ?? { label: s, tone: 'neutral' as const }
}

/** Our side SUPPLIER means the partner is our customer, and the other way round. */
export function partnerRole(ourSide: string): string {
  return ourSide === 'SUPPLIER' ? 'Klant' : 'Leverancier'
}

export const partnerActionLabels: Record<string, string> = {
  ACCEPT: 'Aanvaarden',
  REJECT: 'Weigeren',
  WITHDRAW: 'Intrekken',
  SUSPEND: 'Pauzeren',
  RESUME: 'Hervatten',
  TERMINATE: 'Beëindigen',
}

const kindLabels: Record<string, string> = {
  DATASHEET: 'Datasheet',
  MANUAL: 'Handleiding',
  SAFETY_DATA_SHEET: 'Veiligheidsinformatieblad',
  DECLARATION_OF_CONFORMITY: 'Conformiteitsverklaring',
  CERTIFICATE: 'Certificaat',
  INSTALLATION_GUIDE: 'Installatiegids',
  WARRANTY: 'Garantie',
  TEST_REPORT: 'Testrapport',
  IMAGE: 'Afbeelding',
  OTHER: 'Andere',
}

export function kindLabel(k: string): string {
  return kindLabels[k] ?? k
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} kB`
  return `${(n / 1024 / 1024).toFixed(1)} MB`
}

/** A label in Dutch, else English, else any language. */
export const label = (l?: Record<string, string> | null, fallback = '') => l?.nl ?? l?.en ?? Object.values(l ?? {})[0] ?? fallback
