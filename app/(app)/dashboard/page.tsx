import Link from 'next/link'
import { KpiCard } from '@/components/cards/KpiCard'
import { Badge, Card, cellCls, Notice, primaryBtn, rowCls, secondaryBtn, Table } from '@/components/ui/kit'
import { describeEvent, eventLink, eventSubject, newestEvents } from '@/lib/ospi/events'
import { categoryName, formatDate, statusBadge } from '@/lib/ospi/format'
import { FORBIDDEN, ospi, softly, unlessForbidden } from '@/lib/ospi/server'
import type { CompanyView, DataProposal, NotificationView, OspiEvent, PartnerConnectionView, ProductPage } from '@/lib/ospi/types'

const count = <T,>(v: T[] | typeof FORBIDDEN, pred: (x: T) => boolean = () => true) =>
  v === FORBIDDEN ? '—' : String(v.filter(pred).length)

export default async function DashboardPage() {
  const [company, products, active, partners, proposals, notifications, events] = await Promise.all([
    ospi<CompanyView>('/api/v1/companies/me'),
    ospi<ProductPage>('/api/v1/products', { query: { pageSize: 8, sort: '-updatedAt' } }),
    softly(ospi<ProductPage>('/api/v1/products', { query: { pageSize: 1, status: 'ACTIVE' } }), null),
    unlessForbidden(ospi<PartnerConnectionView[]>('/api/v1/partners')),
    unlessForbidden(ospi<DataProposal[]>('/api/v1/data-proposals', { query: { direction: 'incoming' } })),
    unlessForbidden(ospi<NotificationView[]>('/api/v1/companies/me/notifications', { query: { limit: 100 } })),
    unlessForbidden(newestEvents(10, 4)),
  ])

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold text-brand-700 dark:text-brand-200">{company.legalName}</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">Overzicht</h2>
          <p className="mt-1 max-w-[72ch] text-sm text-slate-600 dark:text-slate-300">
            Je productdata, partners en meldingen in OSPI, in één oogopslag.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/products/new" className={primaryBtn}>
            Nieuw product
          </Link>
          <Link href="/partners" className={secondaryBtn}>
            Partner uitnodigen
          </Link>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Producten" value={String(products.meta.total)} delta={active ? `${active.meta.total} actief` : 'in OSPI'} tone="info" />
        <KpiCard label="Actieve partners" value={count(partners, c => c.status === 'ACTIVE')} delta={partners === FORBIDDEN ? 'geen toegang' : `${count(partners, c => c.status === 'PENDING' && !c.requestedByUs)} verzoek(en) open`} />
        <KpiCard label="Voorstellen te beoordelen" value={count(proposals, p => p.status === 'PENDING')} delta="van partners" tone={proposals !== FORBIDDEN && proposals.some(p => p.status === 'PENDING') ? 'warn' : 'default'} />
        <KpiCard label="Ongelezen meldingen" value={count(notifications, n => !n.readAt)} delta="in je inbox" tone={notifications !== FORBIDDEN && notifications.some(n => !n.readAt) ? 'warn' : 'default'} />
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card title="Laatst gewijzigde producten" actions={<Link href="/products" className="text-sm hover:underline">Alle producten</Link>}>
            <Table head={['Product', 'Categorie', 'Status', 'Gewijzigd']} empty={products.data.length === 0 && 'Nog geen producten. Maak je eerste product aan.'}>
              {products.data.map(p => (
                <tr key={p.id} className={rowCls}>
                  <td className={cellCls}>
                    <Link href={`/products/${p.id}`} className="font-semibold hover:underline">
                      {p.name}
                    </Link>
                    <p className="font-mono text-xs text-slate-500">{p.ospiId}</p>
                  </td>
                  <td className={cellCls}>{categoryName(p)}</td>
                  <td className={cellCls}>
                    <Badge tone={statusBadge(p.status).tone}>{statusBadge(p.status).label}</Badge>
                  </td>
                  <td className={`${cellCls} whitespace-nowrap`}>{formatDate(p.updatedAt)}</td>
                </tr>
              ))}
            </Table>
          </Card>
        </div>
        <Card title="Recente activiteit" actions={<Link href="/audit" className="text-sm hover:underline">Volledige audit</Link>}>
          {events === FORBIDDEN ? (
            <Notice>Je rol heeft geen toegang tot de activiteitenlog (events:read).</Notice>
          ) : events.length === 0 ? (
            <p className="text-sm text-slate-500">Nog geen activiteit in de laatste 30 dagen.</p>
          ) : (
            <ul className="space-y-3">
              {events.map((e: OspiEvent) => {
                const href = eventLink(e)
                const subject = eventSubject(e)
                return (
                  <li key={e.id} className="text-sm">
                    <p className="font-semibold">{describeEvent(e.type)}</p>
                    {subject && (href ? <Link href={href} className="text-xs text-brand-700 hover:underline dark:text-brand-200">{subject}</Link> : <p className="text-xs">{subject}</p>)}
                    <p className="text-xs text-slate-500">{formatDate(e.occurredAt)}</p>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      </section>
    </div>
  )
}
