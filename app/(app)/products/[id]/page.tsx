import { notFound } from 'next/navigation'
import { ProductDetailView, type TabKey } from '@/components/products/ProductDetailView'
import { AttributeEditor } from '@/components/products/AttributeEditor'
import { PassportPanel } from '@/components/products/PassportPanel'
import { AuditPanel, DistributionPanel, DocumentsPanel, MediaPanel, SeriesPanel } from '@/components/products/LivePanels'
import { ContentManager, StatusControl } from '@/components/products/ProductContent'
import { PassportPagePanel } from '@/components/products/PassportPagePanel'
import { FootprintPanel } from '@/components/products/FootprintPanel'
import { CertificatesManager } from '@/components/products/VersionControls'
import { ospi, ospiOrNull, softly } from '@/lib/ospi/server'
import { editableAttributes, toProductDetail } from '@/lib/ospi/productDetail'
import { loadEnumOptions, saveProduct } from './actions'
import type {
  CertificateView,
  BatchView,
  CalculationView,
  CompositionView,
  EmissionFactor,
  InputsView,
  RevisionView,
  CategoryRequirement,
  ContentItem,
  DocumentPage,
  DppProfileView,
  OfferView,
  PartnerConnectionView,
  PageDetails,
  PassportView,
  RelationshipView,
  ProductAttributes,
  RecommendedPrices,
  ProductVersionSummary,
  ProductView,
  SerialView,
  StatusChangeView,
} from '@/lib/ospi/types'

const tabKeys = new Set<TabKey>(['overview', 'attributes', 'media', 'content', 'documents', 'compliance', 'certificates', 'dpppage', 'footprint', 'variants', 'distribution', 'audit'])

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

  const [attrs, variants, docs, template, passport, batches, serials, offers, partners, versions, statuses, axes, revision, content, recommended] = await Promise.all([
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
    softly<{ attribute: string; names: Record<string, string> | null; dataType: string }[]>(ospi(`/api/v1/products/${pid}/variant-axes`), []),
    // Batches and serials need a published revision (404 NO_PUBLISHED_REVISION when there is none).
    softly<{ id: string } | null>(ospiOrNull(`/api/v1/products/${pid}/revisions/current`), null),
    // Blogs, reviews and news about this product for the sellers it supplies (null: API without content yet).
    softly<ContentItem[] | null>(ospi(`/api/v1/content`, { query: { productCode: product.ospiId } }), null),
    softly<RecommendedPrices | null>(ospi(`/api/v1/products/${pid}/recommended-prices`), null),
  ])
  // The branded passport page (ADR-R360); null when the API does not offer it yet.
  const [pageDetails, relationships] = await Promise.all([
    softly<PageDetails | null>(ospi(`/api/v1/products/${pid}/page-details`), null),
    softly<RelationshipView[] | null>(ospi(`/api/v1/products/${pid}/relationships`), null),
  ])
  // Composition per revision and the CO₂e calculation (ADR-R029, ADR-R031).
  const [revisions, inputs, calculations, factors, certificates] = await Promise.all([
    softly<RevisionView[] | null>(ospi(`/api/v1/products/${pid}/revisions`), null),
    softly<InputsView | null>(ospi(`/api/v1/products/${pid}/calculation-inputs`), null),
    softly<CalculationView[] | null>(ospi(`/api/v1/products/${pid}/calculations`), null),
    softly<EmissionFactor[]>(ospi(`/api/v1/emission-factors`), []),
    softly<CertificateView[] | null>(ospi(`/api/v1/certificates`, { query: { productId: pid } }), null),
  ])
  const maxVersion = Math.max(0, ...(revisions ?? []).map(r => r.number))
  const currentRev = revisions?.find(r => r.current) ?? null
  const draftRev = revisions?.find(r => r.status === 'DRAFT') ?? null
  const [currentComposition, draftComposition] = await Promise.all([
    currentRev ? softly<CompositionView | null>(ospi(`/api/v1/products/${pid}/revisions/${currentRev.id}/composition`), null) : Promise.resolve(null),
    draftRev ? softly<CompositionView | null>(ospi(`/api/v1/products/${pid}/revisions/${draftRev.id}/composition`), null) : Promise.resolve(null),
  ])
  const profile = await softly<DppProfileView | null>(
    ospiOrNull(`/api/v1/dpp/profiles/${encodeURIComponent(passport?.profile.code ?? 'GENERIC')}`, {
      query: { version: passport?.profile.version },
    }),
    null
  )

  // Names for the ENUM values the product already has, so the table shows names, not codes.
  const axisEnums = axes.filter(a => a.dataType === 'ENUM').map(a => a.attribute)
  const filledEnums = [
    ...new Set([
      ...template.filter(r => r.dataType === 'ENUM' && attrs?.attributes?.[r.attribute] != null).map(r => r.attribute),
      ...axisEnums,
    ]),
  ]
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
          <span className="font-semibold">Attributen</span>: de {rows.length} attributen die categorie {product.categoryCode} vraagt
          {rows.some(r => r.requirement === 'REQUIRED') ? ', te beginnen met de verplichte' : ''}.
        </li>
        <li>
          <span className="font-semibold">Paspoort (DPP)</span>: maak het productpaspoort aan, vul het in en publiceer het.
        </li>
        <li>
          <span className="font-semibold">Documenten</span> en <span className="font-semibold">Certificaten</span>: datasheets, handleidingen en certificaten.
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
      statusControl={<StatusControl productId={pid} status={product.status} />}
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
        media: <MediaPanel productCode={product.ospiId} productId={pid} documents={documents} description={product.description ?? ''} maxVersion={maxVersion} />,
        content: (
          <ContentManager
            productId={pid}
            productCode={product.ospiId}
            items={content ?? []}
            unavailable={content === null}
            sellers={partners ? partners.filter(c => c.status === 'ACTIVE' && c.ourSide === 'SUPPLIER').length : null}
            images={documents
              .filter(d => d.kind === 'IMAGE' && !d.removedAt && d.audience === 'PUBLIC' && d.publicUrl)
              .map(d => ({ name: d.title, url: d.publicUrl as string }))}
            files={documents
              .filter(d => d.kind !== 'IMAGE' && !d.removedAt && d.audience === 'PUBLIC' && d.publicUrl)
              .map(d => ({ title: d.title, url: d.publicUrl as string }))}
          />
        ),
        dpppage: (
          <PassportPagePanel
            productId={pid}
            productCode={product.ospiId}
            publicUrl={passport?.published ? passport.codeUrl ?? passport.publicUrl : null}
            details={pageDetails}
            documents={documents}
            relationships={relationships}
            attributes={rows
              .filter(r => attrs?.attributes?.[r.code] != null)
              .map(r => ({ code: r.code, name: r.name }))}
            serials={serials}
          />
        ),
        footprint: (
          <FootprintPanel
            productId={pid}
            revisions={revisions}
            current={currentComposition}
            draft={draftComposition}
            inputs={inputs}
            calculations={calculations}
            factors={factors}
          />
        ),
        documents: <DocumentsPanel productCode={product.ospiId} productId={pid} documents={documents} maxVersion={maxVersion} />,
        certificates: (
          <CertificatesManager
            productId={pid}
            certificates={certificates}
            evidence={documents.filter(d => !d.removedAt && ['CERTIFICATE', 'DECLARATION_OF_CONFORMITY', 'TEST_REPORT'].includes(d.kind))}
            maxVersion={maxVersion}
          />
        ),
        variants: (
          <SeriesPanel
            productId={pid}
            productName={product.name}
            isVariant={!!product.parentId}
            axes={axes.map(a => {
              const t = template.find(r => r.attribute === a.attribute)
              return {
                attribute: a.attribute,
                name: (a.names && (a.names.nl || a.names.en || Object.values(a.names)[0])) || a.attribute,
                dataType: a.dataType,
                unit: t?.unit,
                options: enumNames[a.attribute],
              }
            })}
            hasRevision={revision !== null}
            batches={batches}
            serials={serials}
          />
        ),
        distribution: (
          <DistributionPanel
            productId={pid}
            productCode={product.ospiId}
            product={product}
            recommended={recommended}
            offers={offers}
            partners={partners ? partners.filter(p => p.status === 'ACTIVE').length : null}
          />
        ),
        audit: <AuditPanel versions={versions} statuses={statuses} />,
      }}
    />
  )
}
