import Link from 'next/link'
import { PageHeader } from '@/components/layout/PageHeader'
import { adminTenants } from '@/lib/mock/admin/tenants'
import { clsx } from 'clsx'

function StatusPill({ status }: { status: string }) {
  return (
    <span
      className={clsx(
        'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold',
        status === 'active'
          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200'
          : status === 'pending'
          ? 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-200'
          : 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-200'
      )}
    >
      {status}
    </span>
  )
}

export default function AdminTenantsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Tenants"
        subtitle="Beheer bedrijven (tenants), plannen en status."
        actions={
          <button className="inline-flex h-10 items-center justify-center rounded-xl2 bg-brand-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-brand-700">
            Nieuwe tenant
          </button>
        }
      />

      <div className="surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-900/30 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Tenant</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Users</th>
                <th className="px-4 py-3">Products</th>
                <th className="px-4 py-3">Last active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {adminTenants.map(t => (
                <tr key={t.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-900/20">
                  <td className="px-4 py-3">
                    <Link href={`/admin/tenants/${t.id}`} className="font-semibold text-slate-900 hover:underline dark:text-slate-100">
                      {t.name}
                    </Link>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{t.id} • created {t.createdAt}</div>
                  </td>
                  <td className="px-4 py-3"><StatusPill status={t.status} /></td>
                  <td className="px-4 py-3">{t.plan}</td>
                  <td className="px-4 py-3">{t.users}</td>
                  <td className="px-4 py-3">{t.products}</td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{t.lastActive}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
