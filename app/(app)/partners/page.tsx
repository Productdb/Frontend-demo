import Link from 'next/link'
import { PageHeader } from '@/components/layout/PageHeader'
import { PartnerActions } from '@/components/partners/PartnerActions'
import { ActionButton } from '@/components/ui/ActionButton'
import { Badge, Card, cellCls, dangerBtn, rowCls, Table } from '@/components/ui/kit'
import { formatDate, partnerRole, statusBadge } from '@/lib/ospi/format'
import { ospi, softly } from '@/lib/ospi/server'
import type { InvitationView, PartnerConnectionView } from '@/lib/ospi/types'
import { revokeInvitation } from './actions'
import { InviteForm, RequestConnectionForm } from './forms'

export default async function PartnersPage() {
  const [connections, invitations] = await Promise.all([
    ospi<PartnerConnectionView[]>('/api/v1/partners'),
    softly(ospi<InvitationView[]>('/api/v1/partners/invitations'), [] as InvitationView[]),
  ])
  const incoming = connections.filter(c => c.status === 'PENDING' && !c.requestedByUs)
  const others = connections.filter(c => !(c.status === 'PENDING' && !c.requestedByUs))

  const rows = (list: PartnerConnectionView[]) =>
    list.map(c => {
      const s = statusBadge(c.status)
      return (
        <tr key={c.id} className={rowCls}>
          <td className={cellCls}>
            <Link href={`/partners/${c.id}`} className="font-semibold hover:underline">
              {c.partner.name}
            </Link>
            <p className="text-xs text-slate-500">
              {c.partner.businessId} · {c.partner.country}
            </p>
            {c.message && <p className="mt-1 text-xs italic text-slate-500">“{c.message}”</p>}
          </td>
          <td className={cellCls}>{partnerRole(c.ourSide)}</td>
          <td className={cellCls}>
            <Badge tone={s.tone}>{s.label}</Badge>
            {c.status === 'PENDING' && c.requestedByUs && <p className="mt-1 text-xs text-slate-500">Wacht op hun antwoord</p>}
          </td>
          <td className={`${cellCls} text-slate-500`}>{formatDate(c.createdAt)}</td>
          <td className={cellCls}>
            <PartnerActions c={c} />
          </td>
        </tr>
      )
    })

  const head = ['Bedrijf', 'Rol', 'Status', 'Sinds', '']

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Netwerk" title="Partners" subtitle="Je leveranciers en klanten in OSPI." />

      {incoming.length > 0 && (
        <Card title={`Verzoeken voor jou (${incoming.length})`}>
          <Table head={head}>{rows(incoming)}</Table>
        </Card>
      )}

      <Card title="Verbindingen">
        <Table head={head} empty={others.length === 0 && 'Nog geen verbindingen. Vraag er een aan of nodig een bedrijf uit.'}>
          {rows(others)}
        </Table>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Verbinding aanvragen" subtitle="Voor een bedrijf dat al op OSPI staat.">
          <RequestConnectionForm />
        </Card>
        <Card title="Bedrijf uitnodigen" subtitle="Voor een bedrijf dat nog niet op OSPI staat.">
          <InviteForm />
        </Card>
      </div>

      {invitations.length > 0 && (
        <Card title="Uitnodigingen">
          <Table head={['E-mail', 'Rol', 'Status', 'Vervalt', '']}>
            {invitations.map(i => {
              const s = statusBadge(i.status)
              return (
                <tr key={i.id} className={rowCls}>
                  <td className={`${cellCls} font-semibold`}>{i.email}</td>
                  <td className={cellCls}>{partnerRole(i.ourSide)}</td>
                  <td className={cellCls}>
                    <Badge tone={s.tone}>{s.label}</Badge>
                  </td>
                  <td className={`${cellCls} text-slate-500`}>{formatDate(i.expiresAt)}</td>
                  <td className={cellCls}>
                    {i.status === 'PENDING' && (
                      <ActionButton action={revokeInvitation.bind(null, i.id)} className={dangerBtn} confirm={`Uitnodiging voor ${i.email} intrekken?`}>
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
