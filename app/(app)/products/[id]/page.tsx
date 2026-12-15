import { notFound } from 'next/navigation'
import { ProductDetailView, type TabKey } from '@/components/products/ProductDetailView'
import { AttributeEditor } from '@/components/products/AttributeEditor'
import { PassportPanel } from '@/components/products/PassportPanel'
import { AuditPanel, CertificatesPanel, DistributionPanel, SeriesPanel } from '@/components/products/LivePanels'
import { ospi, ospiOrNull, softly } from '@/lib/ospi/server'
import { editableAttributes, toProductDetail } from '@/lib/ospi/productDetail'
import { loadEnumOptions, saveProduct } from './actions'
import type {
  BatchView,
  CategoryRequirement,
  DocumentPage,
  DppProfileView,
  OfferView,
  PartnerConnectionView,
  PassportView,
  ProductAttributes,
  ProductVersionSummary,
  ProductView,
  SerialView,
  StatusChangeView,
} from '@/lib/ospi/types'

const tabKeys = new Set<TabKey>(['overview', 'attributes', 'content', 'documents', 'compliance', 'certificates', 'variants', 'distribution', 'audit'])

export default async function ProductDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ tab?: string; new?: string }>
}) {
  const { id } = await params
  const sp = await searchParams
  // OSPI takes the product id or its OSPI code here.
  const product = await ospiOrNull<ProductView>(`/api/v1/products/${encodeURIComponent(id)}`)
  if (!product) return notFound()
  const pid = product.id

  const [attrs, variants, docs, template, passport, batches, serials, offers, partners, versions, statuses] = await Promise.all([
    softly<ProductAttributes | null>(ospi(`/api/v1/products/${pid}/attributes`), null),
    softly<ProductView[]>(ospi(`/api/v1/products/${pid}/variants`), []),
    softly<DocumentPage | null>(ospi(`/api/v1/documents`, { query: { productId: pid, pageSize: 100 } }), null),
    // The attributes the product's OSPI category (and its ancestors) asks for: the table's rows.
    softly<CategoryRequirement[]>(ospi(`/api/v1/taxonomy/templates/${encodeURIComponent(product.categoryCode)}`), []),
    softly<PassportView | null>(ospiOrNull(`/api/v1/products/${pid}/passport`), null),
    softly<BatchView[]>(ospi(`/api/v1/products/${pid}/batches`), []),
    softly<SerialView[]>(ospi(`/api/v1/products/${pid}/serials`), []),
    softly<OfferView[] | null>(ospi(`/api/v1/offers`, { query: { productCode: product.ospiId, status: 'ALL' } }), null),
    softly<PartnerConnectionView[] | null>(ospi(`/api/v1/partners`), null),
    softly<ProductVersionSummary[]>(ospi(`/api/v1/products/${pid}/versions`), []),
    softly<StatusChangeView[]>(ospi(`/api/v1/products/${pid}/status-history`), []),
  ])
  const profile = await softly<DppProfileView | null>(
    ospiOrNull(`/api/v1/dpp/profiles/${encodeURIComponent(passport?.profile.code ?? 'GENERIC')}`, {
      query: { version: passport?.profile.version },
    }),
    null
  )

  // Names for the ENUM values the product already has, so the table shows names, not codes.
  const filledEnums = template.filter(r => r.dataType === 'ENUM' && attrs?.attributes?.[r.attribute] != null).map(r => r.attribute)
  const enumNames = filledEnums.length ? await softly(loadEnumOptions(filledEnums), {}) : {}

  const documents = docs?.data ?? []
  const detail = toProductDetail(product, attrs, variants, documents, template)
  const { rows, extra } = editableAttributes(product, attrs, template, enumNames)
  const justCreated = sp.new === '1'
  const initialTab: TabKey = tabKeys.has(sp.tab as TabKey) ? (sp.tab as TabKey) : justCreated ? 'attributes' : 'overview'

  const notice = justCreated ? (
    <div className="surface border-l-4 border-brand-600 p-4 text-sm text-slate-700 dark:text-slate-200">
      <p className="font-semibold">Product geregistreerd. Vul het nu verder aan:</p>
      <ol className="mt-2 list-decimal space-y-1 pl-5">
        <li>
          <span className="font-semibold">Attributes</span>: de {rows.length} attributen die categorie {product.categoryCode} vraagt
          {rows.some(r => r.requirement === 'REQUIRED') ? ', te beginnen met de verplichte' : ''}.
        </li>
        <li>
          <span className="font-semibold">Compliance &amp; DPP</span>: maak het productpaspoort aan, vul het in en publiceer het.
        </li>
        <li>
          <span className="font-semibold">Documents</span> en <span className="font-semibold">Certificates</span>: datasheets, handleidingen en certificaten.
        </li>
      </ol>
    </div>
  ) : null

  return (
    <ProductDetailView
      data={detail}
      onSave={saveProduct}
      initialTab={initialTab}
      notice={notice}
      panels={{
        attributes: (
          <AttributeEditor
            productId={pid}
            version={attrs?.version ?? product.version}
            category={product.categoryCode}
            categoryLabel={detail.category === product.categoryCode ? product.categoryCode : `${detail.category} (${product.categoryCode})`}
            rows={rows}
            extra={extra}
            startEditing={justCreated}
          />
        ),
        compliance: <PassportPanel productId={pid} passport={passport} profile={profile} />,
        certificates: <CertificatesPanel documents={documents} passport={passport} />,
        variants: <SeriesPanel batches={batches} serials={serials} />,
        distribution: <DistributionPanel offers={offers} partners={partners ? partners.filter(p => p.status === 'ACTIVE').length : null} />,
        audit: <AuditPanel versions={versions} statuses={statuses} />,
      }}
    />
  )
}
