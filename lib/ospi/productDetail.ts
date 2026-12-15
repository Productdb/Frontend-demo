import type { ProductDetail } from '@/lib/mock/productDetail'
import { categoryName, formatDate, kindLabel, statusLabel } from './format'
import { inputOf, type EditableAttribute } from './attributeForm'
import type { CategoryRequirement, DocumentView, ProductAttributes, ProductView } from './types'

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

const requirementLabels: Record<string, string> = {
  REQUIRED: 'Verplicht',
  RECOMMENDED: 'Aanbevolen',
  OPTIONAL: 'Optioneel',
}

function attributeName(r: CategoryRequirement): string {
  const n = r.names
  const name = (n && (n.nl || n.en || Object.values(n)[0])) || r.attribute
  return r.unit ? `${name} (${r.unit})` : name
}

/**
 * The attribute table: every attribute the product's OSPI category (and its ancestors) asks for,
 * in the category's order, with the product's value or a dash when it is still empty. Values the
 * product has for attributes outside its category follow under "Overig".
 */
export function attributeRowsFor(
  p: Pick<ProductView, 'categoryCode'>,
  attrs: ProductAttributes | null,
  template: CategoryRequirement[]
): ProductDetail['attributes'] {
  const values = attrs?.attributes ?? {}
  const missing = new Set(attrs?.completeness?.missingRequired ?? [])
  const seen = new Set<string>()
  const rows: ProductDetail['attributes'] = []

  for (const r of template) {
    seen.add(r.attribute)
    const v = values[r.attribute]
    const filled = v !== undefined && v !== null && v !== ''
    const inherited = filled && (v as { inherited?: boolean })?.inherited === true
    const level = requirementLabels[r.requirement] ?? r.requirement
    const from = r.fromCategory && r.fromCategory !== p.categoryCode ? ` · via ${r.fromCategory}` : ''
    rows.push({
      group: `${level}${from}`,
      key: attributeName(r),
      value: filled ? `${show(v)}${inherited ? ' (overgeërfd)' : ''}` : '—',
      required: r.requirement === 'REQUIRED',
    })
  }

  for (const [code, v] of Object.entries(values)) {
    if (seen.has(code)) continue
    seen.add(code)
    const inherited = (v as { inherited?: boolean })?.inherited === true
    rows.push({ group: inherited ? 'Overig · overgeërfd' : 'Overig', key: code, value: show(v), required: false })
  }
  for (const code of missing) {
    if (!seen.has(code)) rows.push({ group: 'Verplicht', key: code, value: '—', required: true })
  }
  return rows
}

/** Template rows for the attribute form, and the product's values outside its category. */
export function editableAttributes(
  p: Pick<ProductView, 'categoryCode'>,
  attrs: ProductAttributes | null,
  template: CategoryRequirement[],
  enumNames: Record<string, { code: string; name: string }[]> = {}
): { rows: EditableAttribute[]; extra: { key: string; value: string; inherited: boolean }[] } {
  const values = attrs?.attributes ?? {}
  const inheritedOf = (v: unknown) => (v as { inherited?: boolean } | null)?.inherited === true
  const rows: EditableAttribute[] = template.map(r => {
    const v = values[r.attribute]
    const names = r.names
    return {
      code: r.attribute,
      name: (names && (names.nl || names.en || Object.values(names)[0])) || r.attribute,
      requirement: r.requirement,
      fromCategory: r.fromCategory,
      dataType: r.dataType,
      // A measurement keeps the unit it was entered in.
      unit: ((v as { unit?: string } | null)?.unit as string | undefined) ?? r.unit,
      options: enumNames[r.attribute],
      input: inputOf(v),
      inherited: v != null && inheritedOf(v),
      section: r.section ?? null,
      sectionName: (r.sectionNames && (r.sectionNames.nl || r.sectionNames.en || Object.values(r.sectionNames)[0])) || null,
      sectionOrder: r.sectionOrder ?? null,
    }
  })
  const known = new Set(template.map(r => r.attribute))
  const extra = Object.entries(values)
    .filter(([code]) => !known.has(code))
    .map(([code, v]) => ({ key: code, value: show(v), inherited: inheritedOf(v) }))
  return { rows, extra }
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
  documents: DocumentView[] = [],
  template: CategoryRequirement[] = []
): ProductDetail {
  const c = attrs?.completeness
  const attributeRows = attributeRowsFor(p, attrs, template)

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
