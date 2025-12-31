import { AdminKpiCard } from '@/components/admin/cards/AdminKpiCard'
import { AdminPanel } from '@/components/admin/panels/AdminPanel'
import { getAdminOverview } from '@/lib/mock/admin/overview'

export default function AdminOverviewPage() {
  const data = getAdminOverview()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Admin overview</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Beheer ProductDB als platform: tenants, users, support en security.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <AdminKpiCard label="Tenants" value={data.tenants} hint="Actieve bedrijven" />
        <AdminKpiCard label="Users" value={data.users} hint="Actieve gebruikers" />
        <AdminKpiCard label="Open tickets" value={data.openTickets} hint="Support workload" />
        <AdminKpiCard label="Security alerts" value={data.securityAlerts} hint="Laatste 24u" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <AdminPanel title="Recente onboarding" subtitle="Nieuwste tenants">
          <ul className="space-y-2">
            {data.recentTenants.map(t => (
              <li key={t.id} className="flex items-center justify-between rounded-xl2 border border-slate-200/70 bg-white/60 px-3 py-2 text-sm dark:border-slate-800/70 dark:bg-slate-900/30">
                <span className="min-w-0 truncate font-medium">{t.name}</span>
                <span className="ml-3 shrink-0 text-xs text-slate-500 dark:text-slate-400">{t.createdAt}</span>
              </li>
            ))}
          </ul>
        </AdminPanel>

        <AdminPanel title="Fouten" subtitle="API & webhooks (demo)">
          <ul className="space-y-2">
            {data.recentErrors.map(e => (
              <li key={e.id} className="rounded-xl2 border border-slate-200/70 bg-white/60 px-3 py-2 text-sm dark:border-slate-800/70 dark:bg-slate-900/30">
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate font-medium">{e.title}</span>
                  <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">{e.when}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{e.detail}</p>
              </li>
            ))}
          </ul>
        </AdminPanel>

        <AdminPanel title="Security" subtitle="Signalen (demo)">
          <ul className="space-y-2">
            {data.recentSecurity.map(s => (
              <li key={s.id} className="rounded-xl2 border border-slate-200/70 bg-white/60 px-3 py-2 text-sm dark:border-slate-800/70 dark:bg-slate-900/30">
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate font-medium">{s.title}</span>
                  <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">{s.when}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{s.detail}</p>
              </li>
            ))}
          </ul>
        </AdminPanel>
      </div>
    </div>
  )
}
