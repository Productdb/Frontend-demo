import Link from 'next/link'
import type * as React from 'react'
import { formatDate, kindLabel, statusLabel } from '@/lib/ospi/format'
import { NewBatchForm, NewOfferForm, NewSerialsForm, NewVariantForm, WithdrawOfferButton, type Axis } from './CreateForms'
import type { BatchView, DocumentView, OfferView, PassportView, ProductVersionSummary, SerialView, StatusChangeView } from '@/lib/ospi/types'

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

export function CertificatesPanel({ documents, passport }: { documents: DocumentView[]; passport: PassportView | null }) {
  const certs = documents.filter(d => ['CERTIFICATE', 'DECLARATION_OF_CONFORMITY', 'TEST_REPORT'].includes(d.kind) && !d.removedAt)
  const data = (passport?.draft?.data ?? passport?.published?.data ?? {}) as Record<string, Record<string, unknown>>
  const inDpp = (Array.isArray(data.certificates?.certificates) ? data.certificates.certificates : []) as Record<string, string>[]
  return (
    <div className="space-y-4">
      <Card title="Certificaten en verklaringen (documenten)" action={<Link href="/documents" className={linkClass}>Document opladen</Link>}>
        {certs.length === 0 ? (
          <Empty>Nog geen certificaten, conformiteitsverklaringen of testrapporten bij dit product.</Empty>
        ) : (
          <ResponsiveTable
            head={['Type', 'Titel', 'Zichtbaar voor', 'Bijgewerkt']}
            rows={certs.map(d => [
              kindLabel(d.kind),
              <a key="t" href={`/api/documents/${d.id}/content`} className="hover:underline">
                {d.title}
              </a>,
              d.audience === 'PUBLIC' ? 'Iedereen' : 'Alleen jouw bedrijf',
              formatDate(d.updatedAt),
            ])}
          />
        )}
      </Card>
      <Card title="Certificaten in het productpaspoort">
        {inDpp.length === 0 ? (
          <Empty>Het paspoort vermeldt nog geen certificaten. Vul ze in op de tab Compliance &amp; DPP.</Empty>
        ) : (
          <ResponsiveTable
            head={['Type', 'Uitgever', 'Nummer', 'Geldig tot']}
            rows={inDpp.map(c => [c.type ?? '—', c.issuer ?? '—', c.number ?? '—', c.valid_until ?? '—'])}
          />
        )}
      </Card>
    </div>
  )
}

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
            head={['Nummer', 'Referentie', 'Batch', 'Geproduceerd']}
            rows={serials.map(s => [
              <span key="n" className="font-semibold">{s.number}</span>,
              <span key="r" className="font-mono text-xs">{s.reference}</span>,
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
  offers,
  partners,
}: {
  productId: string
  productCode: string
  offers: OfferView[] | null
  partners: number | null
}) {
  return (
    <div className="space-y-4">
      <Card title="Aanbod aan afnemers" action={<Link href="/partners" className={linkClass}>Partners beheren</Link>}>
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
            head={['Prijs', 'Minimum', 'Levertijd', 'Zichtbaar voor', 'Prijs zichtbaar voor', 'Klantvoorwaarden', 'Status']}
            rows={offers.map(o => [
              `${money(o.listPriceMinor, o.currency)} / ${o.unit}`,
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
