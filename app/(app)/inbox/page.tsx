import Link from 'next/link'
import { PageHeader } from '@/components/layout/PageHeader'
import { ActionButton } from '@/components/ui/ActionButton'
import { Badge, Card, cellCls, dangerBtn, NoAccess, primaryBtn, rowCls, secondaryBtn, Table } from '@/components/ui/kit'
import { formatDate, statusBadge } from '@/lib/ospi/format'
import { show } from '@/lib/ospi/productDetail'
import { FORBIDDEN, ospi, unlessForbidden } from '@/lib/ospi/server'
import type { DataProposal, NotificationView } from '@/lib/ospi/types'
import { markNotificationRead, proposalAction } from './actions'

const OPEN = new Set(['PENDING', 'IN_REVIEW'])

function fieldLabel(key: string) {
  if (key === 'name') return 'Naam'
  if (key === 'description') return 'Beschrijving'
  return key.startsWith('attr:') ? `Attribuut ${key.slice(5)}` : key
}

export default async function InboxPage() {
  const [notifications, incoming, outgoing] = await Promise.all([
    unlessForbidden(ospi<NotificationView[]>('/api/v1/companies/me/notifications', { query: { limit: 100 } })),
    unlessForbidden(ospi<DataProposal[]>('/api/v1/data-proposals', { query: { direction: 'incoming' } })),
    unlessForbidden(ospi<DataProposal[]>('/api/v1/data-proposals', { query: { direction: 'outgoing' } })),
  ])

  const openIncoming = incoming === FORBIDDEN ? [] : incoming.filter(p => OPEN.has(p.status))
  const unread = notifications === FORBIDDEN ? [] : notifications.filter(n => !n.readAt)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Werkvoorraad"
        title="Actie-inbox"
        subtitle={`${openIncoming.length} voorstel(len) om te beoordelen · ${unread.length} ongelezen melding(en)`}
      />

      <Card title="Voorstellen voor jouw producten" subtitle="Andere bedrijven stellen correcties voor. Aanvaarden past de wijziging toe met jouw rechten en validatie.">
        {incoming === FORBIDDEN ? (
          <NoAccess what="dataverzoeken" permission="products:read" />
        ) : (
          <Table head={['Product', 'Veld', 'Nu', 'Voorstel', 'Van', 'Status', '']} empty={incoming.length === 0 && 'Geen voorstellen.'}>
            {incoming.map(p => {
              const s = statusBadge(p.status)
              return (
                <tr key={p.id} className={rowCls}>
                  <td className={cellCls}>
                    <Link href={`/products/${p.productId}`} className="font-semibold hover:underline">
                      {p.productName}
                    </Link>
                    {p.ospiId && <p className="font-mono text-xs text-slate-500">{p.ospiId}</p>}
                  </td>
                  <td className={cellCls}>{fieldLabel(p.fieldKey)}</td>
                  <td className={`${cellCls} max-w-[220px] text-slate-500`}>{show(p.currentValue)}</td>
                  <td className={`${cellCls} max-w-[220px] font-semibold`}>
                    {show(p.proposedValue)}
                    {p.reason && <p className="mt-1 text-xs font-normal italic text-slate-500">“{p.reason}”</p>}
                  </td>
                  <td className={cellCls}>
                    {p.proposerCompanyName}
                    <p className="text-xs text-slate-500">{formatDate(p.createdAt)}</p>
                  </td>
                  <td className={cellCls}>
                    <Badge tone={s.tone}>{s.label}</Badge>
                  </td>
                  <td className={cellCls}>
                    {OPEN.has(p.status) && (
                      <div className="flex flex-wrap gap-2">
                        <ActionButton action={proposalAction.bind(null, p.id, 'accept')} className={primaryBtn.replace('py-2', 'py-1.5').replace('text-sm', 'text-xs')}>
                          Aanvaarden
                        </ActionButton>
                        {p.status === 'PENDING' && (
                          <ActionButton action={proposalAction.bind(null, p.id, 'review')} className={secondaryBtn}>
                            In behandeling
                          </ActionButton>
                        )}
                        <ActionButton
                          action={proposalAction.bind(null, p.id, 'reject')}
                          className={dangerBtn}
                          askReason="Reden (verplicht)"
                          reasonRequired
                        >
                          Weigeren
                        </ActionButton>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
          </Table>
        )}
      </Card>

      <Card title="Meldingen" subtitle="Wat OSPI je bedrijf laat weten, bv. een wijziging door OSPI-medewerkers aan een van je producten.">
        {notifications === FORBIDDEN ? (
          <NoAccess what="meldingen" permission="company:read" />
        ) : (
          <Table head={['Melding', 'Wanneer', '']} empty={notifications.length === 0 && 'Geen meldingen.'}>
            {notifications.map(n => (
              <tr key={n.id} className={rowCls}>
                <td className={cellCls}>
                  <p className={n.readAt ? '' : 'font-semibold'}>{n.title}</p>
                  {n.body && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{n.body}</p>}
                  {n.entityType?.toLowerCase() === 'product' && n.entityId && (
                    <Link href={`/products/${n.entityId}`} className="mt-1 inline-block text-xs text-brand-700 hover:underline dark:text-brand-200">
                      Naar het product
                    </Link>
                  )}
                </td>
                <td className={`${cellCls} text-slate-500`}>{formatDate(n.createdAt)}</td>
                <td className={cellCls}>
                  {!n.readAt ? (
                    <ActionButton action={markNotificationRead.bind(null, n.id)} className={secondaryBtn}>
                      Gelezen
                    </ActionButton>
                  ) : (
                    <span className="text-xs text-slate-400">Gelezen</span>
                  )}
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      {outgoing !== FORBIDDEN && outgoing.length > 0 && (
        <Card title="Jouw voorstellen aan anderen">
          <Table head={['Product', 'Veld', 'Voorstel', 'Eigenaar', 'Status', '']}>
            {outgoing.map(p => {
              const s = statusBadge(p.status)
              return (
                <tr key={p.id} className={rowCls}>
                  <td className={`${cellCls} font-semibold`}>{p.productName}</td>
                  <td className={cellCls}>{fieldLabel(p.fieldKey)}</td>
                  <td className={`${cellCls} max-w-[260px]`}>{show(p.proposedValue)}</td>
                  <td className={cellCls}>{p.ownerCompanyName}</td>
                  <td className={cellCls}>
                    <Badge tone={s.tone}>{s.label}</Badge>
                    {p.decisionReason && <p className="mt-1 text-xs italic text-slate-500">“{p.decisionReason}”</p>}
                  </td>
                  <td className={cellCls}>
                    {OPEN.has(p.status) && (
                      <ActionButton action={proposalAction.bind(null, p.id, 'withdraw')} className={dangerBtn} confirm="Voorstel intrekken?">
                        Intrekken
                      </ActionButton>
                    )}
                  </td>
                </tr>
              )
            })}
          </Table>
        </Card>
      )}
    </div>
  )
}
