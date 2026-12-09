import type { ProductDetail } from '@/lib/mock/productDetail'
import { categoryName, formatDate, kindLabel, statusLabel } from './format'
import type { DocumentView, ProductAttributes, ProductView } from './types'

export function show(v: unknown): string {
  if (v === null || v === undefined) return '—'
  if (typeof v === 'string') return v
  if (typeof v === 'number' || typeof v === 'boolean') return String(v)
  if (Array.isArray(v)) return v.map(show).join(', ')
  if (typeof v === 'object') {
    const o = v as Record<string, unknown>
    // Translated text: show Dutch, else English, else the first language.
    if (!('value' in o)) return show(o.nl ?? o.en ?? Object.values(o)[0])
    return o.unit ? `${show(o.value)} ${o.unit}` : show(o.value)
  }
  return String(v)
}

/**
 * OSPI data in the shape the existing ProductDetailView expects. Sections OSPI does not feed
 * yet (media, certificates, distribution, audit) stay empty; the view marks them
 * as coming in a later phase.
 */
export function toProductDetail(
  p: ProductView,
  attrs: ProductAttributes | null,
  variants: ProductView[],
  documents: DocumentView[] = []
): ProductDetail {
  const c = attrs?.completeness
  const missing = new Set(c?.missingRequired ?? [])
  const attributeRows = Object.entries(attrs?.attributes ?? {}).map(([code, v]) => ({
    group: (v as { inherited?: boolean })?.inherited ? 'Overgeërfd' : 'Product',
    key: code,
    value: show(v),
    required: false,
  }))
  for (const code of missing) attributeRows.push({ group: 'Ontbreekt', key: code, value: '—', required: true })

  return {
    live: true,
    version: p.version,
    id: p.id,
    headCode: p.ospiId,
    uuid: p.id,
    title: p.name,
    category: categoryName(p),
    completeness: c ? c.percent / 100 : 0,
    status: statusLabel(p.status) as ProductDetail['status'],
    issues: c ? c.missingRequired.length + c.outdated.length : 0,
    updatedAt: formatDate(p.updatedAt),
    variantCount: variants.length,
    subtitle: `Bedrijfscode ${p.companyCode} · productnummer ${p.companyProductId} · categorie ${p.categoryCode}`,
    descriptions: { nl: p.description ?? '', en: '' },
    attributes: attributeRows,
    media: [],
    documents: documents.map(d => ({
      id: d.id,
      type: kindLabel(d.kind) as ProductDetail['documents'][number]['type'],
      title: d.title,
      language: (d.language ?? '—').toUpperCase() as ProductDetail['documents'][number]['language'],
      updatedAt: formatDate(d.updatedAt),
    })),
    dpp: { required: false, completeness: 0, missingFields: [] },
    certificates: [],
    distribution: { partners: [] },
    variants: variants.map(v => ({
      id: v.id,
      fullCode: v.ospiId,
      variantOrSeries: v.variantCode,
      version: String(v.version),
      checksum: v.ospiId.split('-').pop() ?? '',
      createdAt: formatDate(v.createdAt),
    })),
    audit: [],
  }
}
