import type { Product } from './products'
import { products } from './products'

export type ProductDocument = {
  id: string
  type: 'Datasheet' | 'Manual' | 'Safety sheet' | 'Technical sheet'
  title: string
  language: 'NL' | 'EN' | 'FR' | 'DE'
  updatedAt: string
}

export type ProductCertificate = {
  id: string
  label: string
  issuer: string
  validFrom: string
  validTo: string
  status: 'Valid' | 'Expiring' | 'Expired'
}

export type ProductAuditItem = {
  id: string
  at: string
  actor: string
  action: string
  detail?: string
}

export type ProductDetail = Product & {
  /** Set for data from OSPI: unwired sections show a placeholder, saving goes to the API. */
  live?: boolean
  /** OSPI product version, sent back on save (optimistic locking). */
  version?: number
  subtitle: string
  descriptions: {
    nl: string
    en: string
  }
  attributes: Array<{ group: string; key: string; value: string; required?: boolean }>
  media: Array<{ id: string; kind: 'Image' | 'Video'; label: string }>
  documents: ProductDocument[]
  dpp: {
    required: boolean
    completeness: number
    missingFields: string[]
  }
  certificates: ProductCertificate[]
  distribution: {
    partners: Array<{ name: string; role: 'Wholesaler' | 'Retailer' | 'App'; sharedFields: string[] }>
  }
  variants: Array<{ id: string; fullCode: string; variantOrSeries: string; version: string; checksum: string; createdAt: string }>
  audit: ProductAuditItem[]
}

export function getProductDetailById(id: string): ProductDetail | null {
  const base = products.find(p => p.id === id)
  if (!base) return null

  const idx = Number(id.replace('prd_', '')) || 1
  const isDppRequired = base.category !== 'ELEC01' ? true : idx % 2 === 0
  const dppCompleteness = Math.max(0.2, Math.min(0.98, base.completeness - 0.08))

  return {
    ...base,
    subtitle: 'Open productdata record (OSPI) — ProductDB dashboard view',
    descriptions: {
      nl: 'Voorbeeldbeschrijving voor de MVP. Hier komt rijke productinformatie: toepassing, voordelen, compatibiliteit, onderhoud en compliance context.',
      en: 'Example description for the MVP. This is where rich product information lives: use cases, benefits, compatibility, maintenance and compliance context.',
    },
    attributes: [
      { group: 'Core', key: 'Manufacturer SKU', value: `SKU-${1000 + idx}`, required: true },
      { group: 'Core', key: 'Brand', value: 'ProductDB Demo', required: true },
      { group: 'Core', key: 'Model', value: `MDL-${idx}` },
      { group: 'Technical', key: 'Voltage', value: idx % 2 ? '230V' : '24V', required: base.category === 'ELEC01' },
      { group: 'Technical', key: 'Material', value: idx % 3 ? 'Aluminium' : 'Stainless steel', required: true },
      { group: 'Dimensions', key: 'Weight', value: `${(0.4 + (idx % 7) * 0.15).toFixed(2)} kg` },
      { group: 'Dimensions', key: 'Width', value: `${80 + (idx % 5) * 10} mm` },
      { group: 'Dimensions', key: 'Height', value: `${40 + (idx % 6) * 8} mm` },
    ],
    media: [
      { id: 'm1', kind: 'Image', label: 'Hero image' },
      { id: 'm2', kind: 'Image', label: 'Back view' },
    ],
    documents: [
      { id: 'd1', type: 'Datasheet', title: 'Datasheet (PDF)', language: 'EN', updatedAt: '2025-12-10' },
      { id: 'd2', type: 'Manual', title: 'Installation manual (PDF)', language: 'NL', updatedAt: '2025-11-03' },
    ],
    dpp: {
      required: isDppRequired,
      completeness: dppCompleteness,
      missingFields:
        isDppRequired && dppCompleteness < 0.85
          ? ['Materials', 'Repairability score', 'Country of origin']
          : [],
    },
    certificates: [
      {
        id: 'c1',
        label: 'CE',
        issuer: 'Notified Body (demo)',
        validFrom: '2024-01-01',
        validTo: idx % 4 === 0 ? '2025-12-20' : '2027-01-01',
        status: idx % 4 === 0 ? 'Expiring' : 'Valid',
      },
    ],
    distribution: {
      partners: [
        {
          name: 'Demo Wholesaler NV',
          role: 'Wholesaler',
          sharedFields: ['Title', 'Attributes', 'Documents'],
        },
        {
          name: 'Retail Group (pilot)',
          role: 'Retailer',
          sharedFields: ['Title', 'Descriptions', 'Media'],
        },
      ],
    },
    variants: Array.from({ length: Math.min(12, base.variantCount) }).map((_, j) => {
      const variantNum = String(98765432 + j + idx).slice(-8)
      const version = String(1 + ((j + idx) % 3))
      const checksum = String(100 + ((j * 37 + idx) % 900))
      const fullCode = `${base.headCode}-${variantNum}-${version}-${checksum}`
      return {
        id: `var_${idx}_${j + 1}`,
        fullCode,
        variantOrSeries: variantNum,
        version,
        checksum,
        createdAt: j === 0 ? 'Vandaag' : `${j + 1}d geleden`,
      }
    }),
    audit: [
      { id: 'a1', at: '2025-12-29 16:42', actor: 'Data Steward', action: 'Updated attributes', detail: 'Material, Voltage' },
      { id: 'a2', at: '2025-12-20 09:14', actor: 'Compliance', action: 'Uploaded certificate', detail: 'CE PDF' },
      { id: 'a3', at: '2025-12-10 11:03', actor: 'Product Manager', action: 'Published product', detail: base.status },
    ],
  }
}
