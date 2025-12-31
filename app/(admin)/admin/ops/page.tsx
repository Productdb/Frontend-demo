import { PageHeader } from '@/components/layout/PageHeader'
import { AdminPanel } from '@/components/admin/panels/AdminPanel'

export default function AdminOpsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Ops" subtitle="Platform health & operations (MVP demo)." />

      <div className="grid gap-4 lg:grid-cols-3">
        <AdminPanel title="Health" subtitle="API / UI status (demo)">
          <ul className="space-y-2 text-sm">
            <li className="flex items-center justify-between"><span>API</span><span className="font-semibold text-emerald-600">Operational</span></li>
            <li className="flex items-center justify-between"><span>Webhooks</span><span className="font-semibold text-amber-600">Degraded</span></li>
            <li className="flex items-center justify-between"><span>Background jobs</span><span className="font-semibold text-emerald-600">Operational</span></li>
          </ul>
        </AdminPanel>

        <AdminPanel title="Queues" subtitle="Workload (demo)">
          <ul className="space-y-2 text-sm">
            <li className="flex items-center justify-between"><span>Validation</span><span className="font-semibold">14</span></li>
            <li className="flex items-center justify-between"><span>Indexing</span><span className="font-semibold">3</span></li>
            <li className="flex items-center justify-between"><span>Webhook retries</span><span className="font-semibold">6</span></li>
          </ul>
        </AdminPanel>

        <AdminPanel title="Actions" subtitle="Admin tools">
          <div className="space-y-2">
            <button className="w-full rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2 text-sm font-semibold hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30">
              Clear demo errors
            </button>
            <button className="w-full rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2 text-sm font-semibold hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30">
              Replay demo webhook
            </button>
          </div>
        </AdminPanel>
      </div>
    </div>
  )
}
