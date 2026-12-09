import Link from 'next/link'
import { PageHeader } from '@/components/layout/PageHeader'
import { ActionButton } from '@/components/ui/ActionButton'
import { Badge, Card, cellCls, dangerBtn, NoAccess, Notice, rowCls, secondaryBtn, Table } from '@/components/ui/kit'
import { describeEvent, eventLink, eventSubject, newestEvents } from '@/lib/ospi/events'
import { formatDate } from '@/lib/ospi/format'
import { FORBIDDEN, ospi, softly, unlessForbidden } from '@/lib/ospi/server'
import type { ApiKeyView, EventTypeView, MemberView, SessionView } from '@/lib/ospi/types'
import { endSession } from './actions'

function device(ua?: string | null): string {
  if (!ua) return 'Onbekend toestel'
  const browser = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : null
  const os = /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'macOS' : /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Linux/.test(ua) ? 'Linux' : null
  return [browser, os].filter(Boolean).join(' op ') || ua.slice(0, 60)
}

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams
  const [events, types, members, keys, sessions] = await Promise.all([
    unlessForbidden(newestEvents(200, 10, type || undefined)),
    softly(ospi<EventTypeView[]>('/api/v1/events/types'), [] as EventTypeView[]),
    softly(ospi<MemberView[]>('/api/v1/companies/me/users'), [] as MemberView[]),
    softly(ospi<ApiKeyView[]>('/api/v1/companies/me/api-keys'), [] as ApiKeyView[]),
    softly(ospi<SessionView[]>('/api/v1/auth/sessions'), [] as SessionView[]),
  ])
  const people = new Map(members.map(m => [m.userId, m.displayName]))
  const keyNames = new Map(keys.map(k => [k.id, k.name]))

  const who = (src?: { actorId?: string | null; apiKeyId?: string | null; systemId: string } | null) => {
    if (!src) return '—'
    if (src.apiKeyId) return `API-key ${keyNames.get(src.apiKeyId) ?? src.apiKeyId.slice(0, 8)}`
    if (src.actorId) return people.get(src.actorId) ?? `Gebruiker ${src.actorId.slice(0, 8)}`
    return src.systemId === 'worker' ? 'OSPI (automatisch)' : src.systemId
  }

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Governance" title="Audit & security" subtitle="Wijzigingen aan je gegevens in OSPI en je eigen aanmeldsessies." />

      <Card title="Activiteit" subtitle="De 200 meest recente events van de laatste 30 dagen.">
        {events === FORBIDDEN ? (
          <NoAccess what="de activiteitenlog" permission="events:read" />
        ) : (
          <div className="space-y-3">
            <form className="flex flex-wrap items-center gap-2">
              <select name="type" defaultValue={type ?? ''} className="rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2 text-sm dark:border-slate-800/70 dark:bg-slate-900/30">
                <option value="">Alle soorten</option>
                {types.map(t => (
                  <option key={t.type} value={t.type}>
                    {describeEvent(t.type)}
                  </option>
                ))}
              </select>
              <button type="submit" className={secondaryBtn}>
                Filteren
              </button>
            </form>
            <Table head={['Wat', 'Waarover', 'Door', 'Wanneer']} empty={events.length === 0 && 'Geen activiteit in de laatste 30 dagen.'}>
              {events.map(e => {
                const link = eventLink(e)
                const subject = eventSubject(e)
                return (
                  <tr key={e.id} className={rowCls}>
                    <td className={cellCls}>
                      <p className="font-semibold">{describeEvent(e.type)}</p>
                      <code className="text-xs text-slate-500">{e.type}</code>
                    </td>
                    <td className={cellCls}>
                      {link ? (
                        <Link href={link} className="hover:underline">
                          {subject ?? 'Bekijken'}
                        </Link>
                      ) : (
                        subject ?? '—'
                      )}
                    </td>
                    <td className={cellCls}>{who(e.source)}</td>
                    <td className={`${cellCls} text-slate-500`}>{formatDate(e.occurredAt)}</td>
                  </tr>
                )
              })}
            </Table>
            <Notice tone="info">
              De log toont de laatste 30 dagen. Aanmeldingen, gebruikers, API-keys en beveiligingsinstellingen verschijnen hier vanaf de OSPI-versie met beveiligingsevents; wat daarvoor gebeurde staat er niet in.
            </Notice>
          </div>
        )}
      </Card>

      <Card title="Jouw sessies" subtitle="Waar je met je OSPI-account bent aangemeld.">
        <Table head={['Toestel', 'Aangemeld', 'Laatst actief', 'Tweestaps', '']} empty={sessions.length === 0 && 'Geen sessies.'}>
          {sessions.map(s => (
            <tr key={s.id} className={rowCls}>
              <td className={cellCls}>
                {device(s.userAgent)} {s.current && <Badge tone="brand">Deze sessie</Badge>}
              </td>
              <td className={`${cellCls} text-slate-500`}>{formatDate(s.createdAt)}</td>
              <td className={`${cellCls} text-slate-500`}>{formatDate(s.lastUsedAt)}</td>
              <td className={cellCls}>{s.mfa ? <Badge tone="good">Ja</Badge> : <Badge>Nee</Badge>}</td>
              <td className={cellCls}>
                {!s.current && (
                  <ActionButton action={endSession.bind(null, s.id)} className={dangerBtn} confirm="Deze sessie beëindigen?">
                    Afmelden
                  </ActionButton>
                )}
              </td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  )
}
