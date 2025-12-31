import { PageHeader } from '@/components/layout/PageHeader'
import { adminAuditEvents } from '@/lib/mock/admin/audit'
import { clsx } from 'clsx'

function Severity({ severity }: { severity: string }) {
  return (
    <span
      className={clsx(
        'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold',
        severity === 'critical'
          ? 'bg-red-50 text-red-700'
          : severity === 'warning'
          ? 'bg-amber-50 text-amber-700'
          : 'bg-slate-100 text-slate-700'
      )}
    >
      {severity}
    </span>
  )
}

export default function AdminAuditPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit & security"
        subtitle="Platformbrede logs (demo). Filter/export komt later via echte backend."
      />

      <div className="surface overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500 dark:bg-slate-900/40 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Wanneer</th>
                <th className="px-4 py-3">Tenant</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Actie</th>
                <th className="px-4 py-3">Target</th>
                <th className="px-4 py-3">Severity</th>
              </tr>
            </thead>
            <tbody>
              {adminAuditEvents.map(e => (
                <tr key={e.id} className="border-t border-slate-200/70 dark:border-slate-800/70">
                  <td className="px-4 py-3 whitespace-nowrap text-slate-500 dark:text-slate-400">{e.when}</td>
                  <td className="px-4 py-3 font-medium">{e.tenantName}</td>
                  <td className="px-4 py-3">{e.actor}</td>
                  <td className="px-4 py-3">{e.action}</td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{e.target}</td>
                  <td className="px-4 py-3">
                    <Severity severity={e.severity} />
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
