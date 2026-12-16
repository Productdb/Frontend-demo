import Link from 'next/link'
import type * as React from 'react'
import { formatDate, kindLabel, statusLabel } from '@/lib/ospi/format'
import { UploadForm } from '@/app/(app)/documents/UploadForm'
import { NewBatchForm, NewOfferForm, NewSerialsForm, NewVariantForm, OfferPriceEditor, WithdrawOfferButton, type Axis } from './CreateForms'
import { BrandMarketsForm, RecommendedPriceEditor } from './PricingPanel'
import { DocumentVersionRange } from './VersionControls'
import type { BatchView, DocumentView, OfferView, PassportView, ProductVersionSummary, ProductView, RecommendedPrices, SerialView, StatusChangeView } from '@/lib/ospi/types'

/**
 * Read-only product tabs fed by OSPI (server components): certificates, batches and serials,
 * distribution (offers) and the product's own history. Variants, batches, serials and offers
 * can be created here too (forms in CreateForms); bulk work belongs in the API.
 */

function Card({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="surface overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 px-4 py-3 dark:border-slate-800/70">
        <h3 className="text-sm font-semibold">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  )
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400">{children}</p>
}

/** A table that becomes stacked cards on small screens: each cell shows its column name there. */
export function ResponsiveTable({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <table className="w-full text-left text-sm">
      <thead className="hidden bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900/40 dark:text-slate-400 md:table-header-group">
        <tr>
          {head.map(h => (
            <th key={h} className="px-4 py-3">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className="block border-t border-slate-200/70 bg-white/70 px-4 py-2 dark:border-slate-800/70 dark:bg-slate-950/10 md:table-row md:p-0">
            {r.map((c, j) => (
              <td key={j} className="flex gap-3 py-1 md:table-cell md:px-4 md:py-3">
                <span className="w-32 shrink-0 text-xs font-semibold uppercase text-slate-400 md:hidden">{head[j]}</span>
                <span className="min-w-0 break-words">{c}</span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const linkClass = 'text-sm font-semibold text-brand-700 hover:underline dark:text-brand-200'

export function SeriesPanel({
  productId,
  productName,
  isVariant,
  axes,
  hasRevision,
  batches,
  serials,
}: {
  productId: string
  productName: string
  isVariant: boolean
  axes: Axis[]
  hasRevision: boolean
  batches: BatchView[]
  serials: SerialView[]
}) {
  return (
    <div className="space-y-4">
      {!isVariant && (
        <div className="surface p-4">
          <NewVariantForm productId={productId} productName={productName} axes={axes} />
        </div>
      )}
      <Card title={`Batches (${batches.length})`}>
        <div className="border-b border-slate-200/70 p-4 dark:border-slate-800/70">
          <NewBatchForm productId={productId} hasRevision={hasRevision} />
        </div>
        {batches.length === 0 ? (
          <Empty>Nog geen productiebatches. Grote aantallen maak je best via de API vanuit je ERP of MES.</Empty>
        ) : (
          <ResponsiveTable
            head={['Nummer', 'Referentie', 'Geproduceerd', 'Hoeveelheid']}
            rows={batches.map(b => [
              <span key="n" className="font-semibold">{b.number}</span>,
              <span key="r" className="font-mono text-xs">{b.reference}</span>,
              b.producedFrom ? `${formatDate(b.producedFrom)}${b.producedTo ? ` – ${formatDate(b.producedTo)}` : ''}` : '—',
              b.quantity != null ? `${b.quantity} ${b.unit ?? ''}` : '—',
            ])}
          />
        )}
      </Card>
      <Card title={`Serienummers (${serials.length})`}>
        <div className="border-b border-slate-200/70 p-4 dark:border-slate-800/70">
          <NewSerialsForm productId={productId} hasRevision={hasRevision} batches={batches.map(b => ({ id: b.id, number: b.number }))} />
        </div>
        {serials.length === 0 ? (
          <Empty>Nog geen serienummers. Grote aantallen maak je best via de API.</Empty>
        ) : (
          <ResponsiveTable
            head={['Serienummer', 'OSPI-code van dit stuk', 'Batch', 'Geproduceerd']}
            rows={serials.map(s => [
              <span key="n" className="flex flex-col">
                <span className="font-semibold">{s.serialReference || s.number}</span>
                {s.serialReference ? (
                  <span className="text-xs text-slate-500 dark:text-slate-400">OSPI-volgnummer {s.number}</span>
                ) : null}
              </span>,
              <span key="r" className="break-all font-mono text-xs">{s.ospiCode || s.reference}</span>,
              s.batchNumber ?? '—',
              formatDate(s.producedAt),
            ])}
          />
        )}
      </Card>
    </div>
  )
}

const audience: Record<string, string> = {
  NOBODY: 'Niemand (prijs op aanvraag)',
  PARTNERS: 'Partners',
  NETWORK: 'OSPI-netwerk',
  PUBLIC: 'Iedereen',
}

function money(minor: number | null | undefined, currency: string) {
  if (minor == null) return 'Op aanvraag'
  return new Intl.NumberFormat('nl-BE', { style: 'currency', currency }).format(minor / 100)
}

export function DistributionPanel({
  productId,
  productCode,
  product,
  recommended,
  offers,
  partners,
}: {
  productId: string
  productCode: string
  product: ProductView
  /** null: the producer's recommended prices could not be read (no permission or older API). */
  recommended: RecommendedPrices | null
  offers: OfferView[] | null
  partners: number | null
}) {
  return (
    <div className="space-y-4">
      <BrandMarketsForm productId={productId} version={product.version} brand={product.brand ?? ''} markets={product.salesMarkets ?? []} />
      <RecommendedPriceEditor
        key={JSON.stringify(recommended?.prices ?? []) + (product.salesMarkets ?? []).join()}
        productId={productId}
        markets={product.salesMarkets ?? []}
        current={recommended}
      />
      <Card
        title="Aanbod aan afnemers"
        action={
          <span className="flex gap-3">
            <Link href="/pricing" className={linkClass}>Prijsregels per partner</Link>
            <Link href="/partners" className={linkClass}>Partners beheren</Link>
          </span>
        }
      >
        {offers === null ? (
          <Empty>Je hebt geen toegang tot het aanbod van dit bedrijf.</Empty>
        ) : (
          <>
          <div className="border-b border-slate-200/70 p-4 dark:border-slate-800/70">
            <NewOfferForm productId={productId} productCode={productCode} />
          </div>
          {offers.length === 0 ? (
          <Empty>Dit product wordt nog niet aangeboden.</Empty>
          ) : (
          <ResponsiveTable
            head={['Basisprijs', 'Niet-klanten', 'Minimum', 'Levertijd', 'Zichtbaar voor', 'Prijs zichtbaar voor', 'Klantvoorwaarden', 'Status']}
            rows={offers.map(o => [
              <span key="p" className="block">
                {money(o.listPriceMinor, o.currency)} / {o.unit}
                {o.status === 'ACTIVE' && o.version != null && (
                  <span className="mt-1 block">
                    <OfferPriceEditor
                      productId={productId}
                      offerId={o.id}
                      version={o.version}
                      listPriceMinor={o.listPriceMinor ?? null}
                      nonCustomerPriceMinor={o.nonCustomerPriceMinor ?? null}
                    />
                  </span>
                )}
              </span>,
              o.nonCustomerPriceMinor == null ? (
                '—'
              ) : (
                <span key="nc" className="block">
                  {money(o.nonCustomerPriceMinor, o.currency)}
                  {!o.nonCustomerOrdersAllowed && (
                    <span className="block text-[11px] text-amber-700 dark:text-amber-300">Niet toegelaten in deze categorie</span>
                  )}
                </span>
              ),
              `${o.minOrderQty} ${o.unit}`,
              o.leadTimeDays != null ? `${o.leadTimeDays} dagen` : '—',
              audience[o.visibleTo] ?? o.visibleTo,
              audience[o.priceVisibleTo] ?? o.priceVisibleTo,
              String(o.customerTerms),
              o.status === 'ACTIVE' ? (
                <span key="s" className="flex items-center gap-3">
                  Actief <WithdrawOfferButton productId={productId} offerId={o.id} />
                </span>
              ) : (
                'Ingetrokken'
              ),
            ])}
          />
          )}
          </>
        )}
      </Card>
      {partners !== null && (
        <div className="surface p-4 text-sm text-slate-600 dark:text-slate-300">
          {partners === 0
            ? 'Je hebt nog geen actieve partnerconnecties: productinformatie stroomt pas door de keten als je met groothandels en retailers verbonden bent.'
            : `${partners} actieve partnerconnectie(s) ontvangen de productinformatie van dit product volgens hun connectie.`}
        </div>
      )}
    </div>
  )
}

const changeLabels: Record<string, string> = {
  'product.register': 'Geregistreerd',
  'product.update': 'Naam of beschrijving gewijzigd',
  'product.status_change': 'Status gewijzigd',
  'product.attributes': 'Attributen gewijzigd',
  'product.archive': 'Gearchiveerd',
  'product.restore': 'Teruggezet',
}

export function AuditPanel({ versions, statuses }: { versions: ProductVersionSummary[]; statuses: StatusChangeView[] }) {
  return (
    <div className="space-y-4">
      <Card title="Wijzigingen (productversies)">
        {versions.length === 0 ? (
          <Empty>Geen versiegeschiedenis.</Empty>
        ) : (
          <ResponsiveTable
            head={['Versie', 'Wijziging', 'Door', 'Wanneer']}
            rows={versions.map(v => [
              `v${v.version}`,
              changeLabels[v.change] ?? v.change,
              v.apiKeyId ? 'API-sleutel' : v.changedBy ? 'Gebruiker' : 'Systeem',
              formatDate(v.createdAt),
            ])}
          />
        )}
      </Card>
      <Card title="Statusgeschiedenis">
        {statuses.length === 0 ? (
          <Empty>Geen statuswijzigingen.</Empty>
        ) : (
          <ResponsiveTable
            head={['Van', 'Naar', 'Reden', 'Wanneer']}
            rows={statuses.map(s => [s.fromStatus ? statusLabel(s.fromStatus) : '—', statusLabel(s.toStatus), s.reason ?? '—', formatDate(s.changedAt)])}
          />
        )}
      </Card>
    </div>
  )
}

const IMAGE_KINDS = ['IMAGE'] as const
const FILE_KINDS = ['DATASHEET', 'MANUAL', 'SAFETY_DATA_SHEET', 'DECLARATION_OF_CONFORMITY', 'CERTIFICATE', 'INSTALLATION_GUIDE', 'WARRANTY', 'TEST_REPORT', 'SOFTWARE', 'CAD', 'VIDEO', 'TRAINING', 'OTHER'] as const

/** Product images (documents of kind IMAGE), with an upload form for this product. */
export function MediaPanel({
  productCode,
  productId,
  documents,
  description,
  maxVersion,
}: {
  productCode: string
  productId: string
  documents: DocumentView[]
  description: string
  /** The highest product version, for "applies to versions" (0: none yet). */
  maxVersion: number
}) {
  const images = documents.filter(d => d.kind === 'IMAGE' && !d.removedAt)
  return (
    <div className="space-y-4">
      <Card title={`Afbeeldingen (${images.length})`}>
        {images.length === 0 ? (
          <Empty>Nog geen afbeeldingen. Voeg hieronder productfoto&apos;s toe; publieke afbeeldingen verschijnen ook in het productpaspoort.</Empty>
        ) : (
          <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-5">
            {images.map(d => (
              <div key={d.id}>
              <a href={`/api/documents/${d.id}/content`} target="_blank" rel="noreferrer" className="group block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/documents/${d.id}/content`}
                  alt={d.title}
                  loading="lazy"
                  className="aspect-square w-full rounded-xl2 border border-slate-200/70 bg-white object-contain dark:border-slate-800/70"
                />
                <span className="mt-1 block truncate text-xs text-slate-600 group-hover:underline dark:text-slate-300">{d.title}</span>
                <span className="block text-[11px] text-slate-400">{d.audience === 'PUBLIC' ? 'Publiek' : 'Afgeschermd'}</span>
              </a>
              {maxVersion > 0 && <DocumentVersionRange productId={productId} doc={d} maxVersion={maxVersion} />}
              </div>
            ))}
          </div>
        )}
        <div className="border-t border-slate-200/70 p-4 dark:border-slate-800/70">
          <UploadForm
            productCode={productCode}
            kinds={IMAGE_KINDS}
            defaultKind="IMAGE"
            defaultAudience="PUBLIC"
            accept=".png,.jpg,.jpeg,.webp"
            hint="PNG, JPEG of WebP, tot 25 MB."
          />
        </div>
      </Card>
      <div className="surface p-4 text-sm text-slate-600 dark:text-slate-300">
        <p className="font-semibold text-slate-800 dark:text-slate-100">Beschrijving</p>
        <p className="mt-1 whitespace-pre-line">{description || 'Nog geen beschrijving. Pas ze aan met Bewerken bovenaan.'}</p>
      </div>
    </div>
  )
}

/** Every document of this product, with an upload form that links new files to it. */
export function DocumentsPanel({ productCode, productId, documents, maxVersion }: { productCode: string; productId: string; documents: DocumentView[]; maxVersion: number }) {
  const files = documents.filter(d => d.kind !== 'IMAGE' && !d.removedAt)
  return (
    <Card title={`Documenten (${files.length})`} action={<Link href="/documents" className={linkClass}>Alle documenten</Link>}>
      {files.length === 0 ? (
        <Empty>Nog geen documenten bij dit product.</Empty>
      ) : (
        <ResponsiveTable
          head={['Type', 'Titel', 'Taal', 'Zichtbaar voor', 'Productversies', 'Bijgewerkt']}
          rows={files.map(d => [
            kindLabel(d.kind),
            <a key="t" href={`/api/documents/${d.id}/content`} className="hover:underline">
              {d.title}
            </a>,
            (d.language ?? '—').toUpperCase(),
            d.audience === 'PUBLIC' ? 'Iedereen' : 'Alleen jouw bedrijf',
            maxVersion > 0 ? <DocumentVersionRange key="v" productId={productId} doc={d} maxVersion={maxVersion} /> : 'Alle versies',
            formatDate(d.updatedAt),
          ])}
        />
      )}
      <div className="border-t border-slate-200/70 p-4 dark:border-slate-800/70">
        <p className="mb-2 text-sm font-semibold">Document toevoegen</p>
        <p className="mb-2 text-xs text-slate-500">
          Een nieuw document geldt voor alle productversies. Geldt het maar voor sommige (bv. een nieuwe handleiding vanaf versie 3), klik dan op &quot;Alle versies&quot; in de lijst.
        </p>
        <UploadForm productCode={productCode} kinds={FILE_KINDS} />
      </div>
    </Card>
  )
}
