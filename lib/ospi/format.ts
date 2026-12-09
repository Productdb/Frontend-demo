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
