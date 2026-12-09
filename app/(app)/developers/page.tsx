import { PageHeader } from '@/components/layout/PageHeader'
import { ActionButton } from '@/components/ui/ActionButton'
import { Badge, Card, cellCls, dangerBtn, NoAccess, rowCls, secondaryBtn, Table } from '@/components/ui/kit'
import { formatDate } from '@/lib/ospi/format'
import { FORBIDDEN, ospi, softly, unlessForbidden } from '@/lib/ospi/server'
import type { ApiKeyView, EventTypeView, MeView, WebhookView } from '@/lib/ospi/types'
import { deleteWebhook, pingWebhook, revokeApiKey } from './actions'
import { CreateApiKeyForm, CreateWebhookForm } from './forms'

// OSPI never lets an API key manage people or other keys.
const NOT_FOR_KEYS = new Set(['users:manage', 'api_keys:manage'])

export default async function DevelopersPage() {
  const [me, keys, webhooks, eventTypes] = await Promise.all([
    ospi<MeView>('/api/v1/auth/me'),
    unlessForbidden(ospi<ApiKeyView[]>('/api/v1/companies/me/api-keys')),
    unlessForbidden(ospi<WebhookView[]>('/api/v1/webhooks')),
    softly(ospi<EventTypeView[]>('/api/v1/events/types'), [] as EventTypeView[]),
  ])
  const keyPermissions = me.permissions.filter(p => !NOT_FOR_KEYS.has(p)).sort()

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="API" title="Developers" subtitle="API-keys en webhooks van dit bedrijf in OSPI." />

      <Card title="API-keys" subtitle="Voor ERP's, webshops en scripts. Een key krijgt nooit meer rechten dan jij.">
        {keys === FORBIDDEN ? (
          <NoAccess what="API-keys" permission="api_keys:manage" />
        ) : (
          <div className="space-y-4">
            <Table head={['Naam', 'Prefix', 'Rechten', 'Laatst gebruikt', 'Status', '']} empty={keys.length === 0 && 'Nog geen API-keys.'}>
              {keys.map(k => {
                const expired = !!k.expiresAt && new Date(k.expiresAt) < new Date()
                return (
                  <tr key={k.id} className={rowCls}>
                    <td className={cellCls}>
                      <p className="font-semibold">{k.name}</p>
                      <p className="text-xs text-slate-500">Aangemaakt {formatDate(k.createdAt)}</p>
                    </td>
                    <td className={cellCls}>
                      <code className="text-xs">{k.prefix}…</code>
                    </td>
                    <td className={cellCls}>
                      <div className="flex max-w-[360px] flex-wrap gap-1">
                        {k.permissions.map(p => (
                          <Badge key={p}>{p}</Badge>
                        ))}
                      </div>
                    </td>
                    <td className={`${cellCls} text-slate-500`}>{formatDate(k.lastUsedAt)}</td>
                    <td className={cellCls}>
                      {k.revokedAt ? (
                        <Badge tone="crit">Ingetrokken</Badge>
                      ) : expired ? (
                        <Badge tone="warn">Vervallen</Badge>
                      ) : (
                        <Badge tone="good">Actief{k.expiresAt ? ` tot ${formatDate(k.expiresAt)}` : ''}</Badge>
                      )}
                    </td>
                    <td className={cellCls}>
                      {!k.revokedAt && (
                        <ActionButton
                          action={revokeApiKey.bind(null, k.id)}
                          className={dangerBtn}
                          confirm={`API-key "${k.name}" intrekken? Ze stopt meteen met werken.`}
                        >
                          Intrekken
                        </ActionButton>
                      )}
                    </td>
                  </tr>
                )
              })}
            </Table>
            <details className="rounded-xl2 border border-slate-200/70 p-3 dark:border-slate-800/70">
              <summary className="cursor-pointer text-sm font-semibold">Nieuwe API-key</summary>
              <div className="mt-3">
                <CreateApiKeyForm permissions={keyPermissions} />
              </div>
            </details>
          </div>
        )}
      </Card>

      <Card title="Webhooks" subtitle="OSPI stuurt elk event als ondertekende POST (header OSPI-Signature) naar je URL.">
        {webhooks === FORBIDDEN ? (
          <NoAccess what="webhooks" permission="webhooks:manage" />
        ) : (
          <div className="space-y-4">
            <Table head={['URL', 'Events', 'Status', '']} empty={webhooks.length === 0 && 'Nog geen webhooks.'}>
              {webhooks.map(w => (
                <tr key={w.id} className={rowCls}>
                  <td className={cellCls}>
                    <p className="break-all font-semibold">{w.url}</p>
                    {w.description && <p className="text-xs text-slate-500">{w.description}</p>}
                  </td>
                  <td className={cellCls}>
                    {w.eventTypes.length === 0 ? (
                      <Badge tone="brand">Alle events</Badge>
                    ) : (
                      <div className="flex max-w-[360px] flex-wrap gap-1">
                        {w.eventTypes.map(t => (
                          <Badge key={t}>{t}</Badge>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className={cellCls}>{w.active ? <Badge tone="good">Actief</Badge> : <Badge tone="warn">Gepauzeerd</Badge>}</td>
                  <td className={cellCls}>
                    <div className="flex flex-wrap gap-2">
                      <ActionButton action={pingWebhook.bind(null, w.id)} className={secondaryBtn}>
                        Test (ping)
                      </ActionButton>
                      <ActionButton
                        action={deleteWebhook.bind(null, w.id)}
                        className={dangerBtn}
                        confirm={`Webhook naar ${w.url} verwijderen?`}
                      >
                        Verwijderen
                      </ActionButton>
                    </div>
                  </td>
                </tr>
              ))}
            </Table>
            <details className="rounded-xl2 border border-slate-200/70 p-3 dark:border-slate-800/70">
              <summary className="cursor-pointer text-sm font-semibold">Nieuwe webhook</summary>
              <div className="mt-3">
                <CreateWebhookForm eventTypes={eventTypes.map(e => e.type).sort()} />
              </div>
            </details>
          </div>
        )}
      </Card>
    </div>
  )
}
