import Link from 'next/link'
import { PageHeader } from '@/components/layout/PageHeader'
import { ActionButton } from '@/components/ui/ActionButton'
import { Badge, Card, cellCls, dangerBtn, NoAccess, rowCls, secondaryBtn, Table } from '@/components/ui/kit'
import { formatDate } from '@/lib/ospi/format'
import { FORBIDDEN, ospi, softly, unlessForbidden } from '@/lib/ospi/server'
import type { CompanyCodeView, CompanyView, MeView, MemberView, MfaStatus, RoleView } from '@/lib/ospi/types'
import { removeMember, setMemberStatus, setRequireMfa } from './actions'
import { AddMemberForm, CompanyCodeForm, CompanyForm, MemberRolesForm } from './forms'

const memberTone = { ACTIVE: 'good', INVITED: 'warn', DISABLED: 'neutral' } as const
const memberLabel: Record<string, string> = { ACTIVE: 'Actief', INVITED: 'Uitgenodigd', DISABLED: 'Uitgeschakeld' }

export default async function SettingsPage() {
  const [company, me, mfa, codes, members, roles] = await Promise.all([
    ospi<CompanyView>('/api/v1/companies/me'),
    ospi<MeView>('/api/v1/auth/me'),
    softly<MfaStatus | null>(ospi('/api/v1/auth/mfa'), null),
    softly(ospi<CompanyCodeView[]>('/api/v1/companies/me/company-codes'), [] as CompanyCodeView[]),
    unlessForbidden(ospi<MemberView[]>('/api/v1/companies/me/users')),
    softly(ospi<RoleView[]>('/api/v1/companies/me/roles'), [] as RoleView[]),
  ])
  const can = (p: string) => me.permissions.includes(p)
  const canManageUsers = can('users:manage')

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Beheer" title="Instellingen" subtitle={`${company.legalName} · OSPI business id ${company.businessId}`} />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Bedrijfsprofiel" subtitle={can('company:write') ? undefined : 'Alleen lezen: je hebt geen recht company:write.'}>
          <CompanyForm company={company} canEdit={can('company:write')} />
        </Card>

        <div className="space-y-6">
          <Card title="Bedrijfscodes" subtitle="Het eerste segment van je OSPI-codes.">
            <ul className="mb-3 space-y-1">
              {codes.length === 0 && <li className="text-sm text-slate-500">Nog geen bedrijfscode.</li>}
              {codes.map(c => (
                <li key={c.id} className="flex items-center justify-between text-sm">
                  <code className="font-semibold">{c.code}</code>
                  {c.status === 'ACTIVE' ? <Badge tone="good">Actief</Badge> : <Badge>Ingetrokken</Badge>}
                </li>
              ))}
            </ul>
            {can('company_codes:manage') && <CompanyCodeForm />}
          </Card>

          <Card title="Paspoortpagina" subtitle="Je logo en kleuren op de publieke pagina achter de QR-code.">
            <Link href="/settings/branding" className={secondaryBtn}>
              Huisstijl instellen
            </Link>
          </Card>

          <Card title="Beveiliging">
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span>Jouw tweestapsaanmelding</span>
                {mfa?.enabled ? <Badge tone="good">Aan</Badge> : <Badge tone="warn">Uit</Badge>}
              </div>
              {mfa?.enabled && <p className="text-xs text-slate-500">{mfa.recoveryCodesLeft} herstelcodes over.</p>}
              <div className="flex items-center justify-between">
                <span>Verplicht voor alle leden</span>
                {company.requireMfa ? <Badge tone="good">Ja</Badge> : <Badge>Nee</Badge>}
              </div>
              {canManageUsers && (
                <ActionButton
                  action={setRequireMfa.bind(null, !company.requireMfa)}
                  className={secondaryBtn}
                  confirm={
                    company.requireMfa
                      ? 'Tweestapsaanmelding niet langer verplichten?'
                      : 'Tweestapsaanmelding verplichten? Leden zonder kunnen daarna alleen nog MFA instellen.'
                  }
                >
                  {company.requireMfa ? 'Niet meer verplichten' : 'Verplichten voor iedereen'}
                </ActionButton>
              )}
              <p className="text-xs text-slate-500">Dit verplichten kan alleen wie zelf met tweestapsaanmelding is aangemeld.</p>
            </div>
          </Card>
        </div>
      </div>

      <Card title="Gebruikers en rollen">
        {members === FORBIDDEN ? (
          <NoAccess what="gebruikersbeheer" permission="users:manage" />
        ) : (
          <div className="space-y-4">
            <Table head={['Persoon', 'Rollen', 'Status', 'Lid sinds', '']} empty={members.length === 0 && 'Geen leden.'}>
              {members.map(m => {
                const isMe = m.userId === me.userId
                return (
                  <tr key={m.userId} className={rowCls}>
                    <td className={cellCls}>
                      <p className="font-semibold">
                        {m.displayName} {isMe && <span className="text-xs font-normal text-slate-500">(jij)</span>}
                      </p>
                      <p className="text-xs text-slate-500">{m.email}</p>
                    </td>
                    <td className={cellCls}>
                      <div className="flex flex-wrap gap-1">
                        {m.roles.map(r => (
                          <Badge key={r} tone={r === 'Owner' ? 'brand' : 'neutral'}>
                            {r}
                          </Badge>
                        ))}
                      </div>
                      {canManageUsers && roles.length > 0 && (
                        <details className="mt-1">
                          <summary className="cursor-pointer text-xs text-brand-700 dark:text-brand-200">Wijzigen</summary>
                          <MemberRolesForm userId={m.userId} roles={roles} current={m.roles} />
                        </details>
                      )}
                    </td>
                    <td className={cellCls}>
                      <Badge tone={memberTone[m.status as keyof typeof memberTone] ?? 'neutral'}>{memberLabel[m.status] ?? m.status}</Badge>
                    </td>
                    <td className={`${cellCls} text-slate-500`}>{formatDate(m.createdAt)}</td>
                    <td className={cellCls}>
                      {canManageUsers && !isMe && (
                        <div className="flex flex-wrap gap-2">
                          {m.status === 'ACTIVE' && (
                            <ActionButton action={setMemberStatus.bind(null, m.userId, 'DISABLED')} className={secondaryBtn} confirm={`${m.displayName} uitschakelen?`}>
                              Uitschakelen
                            </ActionButton>
                          )}
                          {m.status === 'DISABLED' && (
                            <ActionButton action={setMemberStatus.bind(null, m.userId, 'ACTIVE')} className={secondaryBtn}>
                              Inschakelen
                            </ActionButton>
                          )}
                          <ActionButton
                            action={removeMember.bind(null, m.userId)}
                            className={dangerBtn}
                            confirm={`${m.displayName} uit ${company.legalName} verwijderen? Het account en andere bedrijven blijven bestaan.`}
                          >
                            {m.status === 'INVITED' ? 'Uitnodiging intrekken' : 'Verwijderen'}
                          </ActionButton>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </Table>
            {canManageUsers && roles.length > 0 && (
              <details className="rounded-xl2 border border-slate-200/70 p-3 dark:border-slate-800/70">
                <summary className="cursor-pointer text-sm font-semibold">Persoon toevoegen</summary>
                <div className="mt-3">
                  <AddMemberForm roles={roles} />
                </div>
              </details>
            )}
          </div>
        )}
      </Card>
    </div>
  )
}
