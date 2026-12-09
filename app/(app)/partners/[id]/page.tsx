import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageHeader } from '@/components/layout/PageHeader'
import { PartnerActions } from '@/components/partners/PartnerActions'
import { Badge, Card, secondaryBtn } from '@/components/ui/kit'
import { formatDate, partnerRole, statusBadge } from '@/lib/ospi/format'
import { ospiOrNull } from '@/lib/ospi/server'
import type { PartnerConnectionView } from '@/lib/ospi/types'

export default async function PartnerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const c = await ospiOrNull<PartnerConnectionView>(`/api/v1/partners/${encodeURIComponent(id)}`)
  if (!c) return notFound()
  const s = statusBadge(c.status)

  const facts: Array<[string, React.ReactNode]> = [
    ['OSPI business id', <code key="b">{c.partner.businessId}</code>],
    ['Land', c.partner.country],
    ['Rol', partnerRole(c.ourSide)],
    ['Status', <Badge key="s" tone={s.tone}>{s.label}</Badge>],
    ['Aangevraagd door', c.requestedByUs ? 'Ons' : c.partner.name],
    ['Aangevraagd op', formatDate(c.createdAt)],
    ['Beantwoord op', formatDate(c.respondedAt)],
  ]
  if (c.status === 'SUSPENDED') facts.push(['Gepauzeerd door', c.suspendedByUs ? 'Ons' : c.partner.name])
  if (c.endedAt) facts.push(['Beëindigd op', formatDate(c.endedAt)])
  if (c.message) facts.push(['Bericht', c.message])
  if (c.reason) facts.push(['Reden', c.reason])

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Partner"
        title={c.partner.name}
        subtitle={`${partnerRole(c.ourSide)} in je OSPI-netwerk`}
        actions={
          <Link href="/partners" className={secondaryBtn}>
            Terug
          </Link>
        }
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Verbinding" className="lg:col-span-2">
          <dl className="grid gap-3 sm:grid-cols-2">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">{k}</dt>
                <dd className="mt-0.5 text-sm">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card title="Acties" subtitle={c.allowedActions.length ? undefined : 'Geen acties mogelijk in deze status.'}>
          <PartnerActions c={c} />
        </Card>
      </div>
    </div>
  )
}
