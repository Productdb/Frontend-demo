import { PageHeader } from '@/components/layout/PageHeader'
import { AdminPanel } from '@/components/admin/panels/AdminPanel'

export default function AdminConfigPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Config" subtitle="Feature flags & platform defaults (MVP demo)." />

      <div className="grid gap-4 lg:grid-cols-2">
        <AdminPanel title="Feature flags" subtitle="Per tenant of globaal">
          <ul className="space-y-2 text-sm">
            <li className="flex items-center justify-between rounded-xl2 border border-slate-200/70 bg-white/60 px-3 py-2 dark:border-slate-800/70 dark:bg-slate-900/30">
              <span>DPP module</span>
              <span className="text-xs font-semibold text-brand-700 dark:text-brand-200">ON</span>
            </li>
            <li className="flex items-center justify-between rounded-xl2 border border-slate-200/70 bg-white/60 px-3 py-2 dark:border-slate-800/70 dark:bg-slate-900/30">
              <span>Marketing/publishing</span>
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">OFF</span>
            </li>
            <li className="flex items-center justify-between rounded-xl2 border border-slate-200/70 bg-white/60 px-3 py-2 dark:border-slate-800/70 dark:bg-slate-900/30">
              <span>AI matching</span>
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">OFF</span>
            </li>
          </ul>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            TODO: koppel aan admin API (PATCH /admin/tenants/:id/features).
          </p>
        </AdminPanel>

        <AdminPanel title="Platform defaults" subtitle="Rate limits & policies">
          <ul className="space-y-2 text-sm">
            <li className="flex items-center justify-between rounded-xl2 border border-slate-200/70 bg-white/60 px-3 py-2 dark:border-slate-800/70 dark:bg-slate-900/30">
              <span>Max uploads</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">50MB</span>
            </li>
            <li className="flex items-center justify-between rounded-xl2 border border-slate-200/70 bg-white/60 px-3 py-2 dark:border-slate-800/70 dark:bg-slate-900/30">
              <span>Public API rate</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">120 rpm</span>
            </li>
            <li className="flex items-center justify-between rounded-xl2 border border-slate-200/70 bg-white/60 px-3 py-2 dark:border-slate-800/70 dark:bg-slate-900/30">
              <span>Partner API rate</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">600 rpm</span>
            </li>
          </ul>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            TODO: koppel aan config service / feature store.
          </p>
        </AdminPanel>
      </div>
    </div>
  )
}
