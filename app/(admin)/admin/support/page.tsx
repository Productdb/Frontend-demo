import Link from 'next/link'
import { PageHeader } from '@/components/layout/PageHeader'
import { adminTickets } from '@/lib/mock/admin/tickets'
import { clsx } from 'clsx'

function Status({ status }: { status: string }) {
  return (
    <span
      className={clsx(
        'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold',
        status === 'open' && 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-200',
        status === 'waiting' && 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-200',
        status === 'resolved' && 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200'
      )}
    >
      {status}
    </span>
  )
}

export default function AdminSupportPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Support"
        subtitle="Beheer vragen, incidenten en onboarding issues (demo)"
        actions={
          <Link
            href="#"
            className="inline-flex h-10 items-center justify-center rounded-xl2 bg-brand-600 px-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            Nieuw ticket
          </Link>
        }
      />

      <div className="surface p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-semibold">Tickets</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Statisch (MVP)</p>
        </div>

        <div className="overflow-hidden rounded-xl2 border border-slate-200/70 dark:border-slate-800/70">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs text-slate-500 dark:bg-slate-900/40 dark:text-slate-400">
              <tr>
                <th className="px-3 py-2">Datum</th>
                <th className="px-3 py-2">Tenant</th>
                <th className="px-3 py-2">Titel</th>
                <th className="px-3 py-2">Categorie</th>
                <th className="px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {adminTickets.map(t => (
                <tr key={t.id} className="bg-white/60 hover:bg-white dark:bg-slate-900/20 dark:hover:bg-slate-900/40">
                  <td className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">{t.createdAt}</td>
                  <td className="px-3 py-2 font-medium">{t.tenantName}</td>
                  <td className="px-3 py-2">{t.title}</td>
                  <td className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">{t.category}</td>
                  <td className="px-3 py-2">
                    <Status status={t.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
