import { PageHeader } from '@/components/layout/PageHeader'

const events = [
  { id: 'e1', what: 'Permission changed: Partner par_1 → Documents:read requested', who: 'Admin', when: 'Vandaag 09:12' },
  { id: 'e2', what: 'Product prd_12 validated (attributes)', who: 'Data Steward', when: 'Gisteren 16:40' },
  { id: 'e3', what: 'API key rotated for entity Main', who: 'Admin', when: 'Gisteren 10:03' },
]

export default function AuditPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Governance"
        title="Audit & security"
        subtitle="ISO27001-ready logboek van wijzigingen, exports, logins en partner access."
      />
      <div className="surface overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900/40 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Event</th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Wanneer</th>
            </tr>
          </thead>
          <tbody>
            {events.map(e => (
              <tr key={e.id} className="border-t border-slate-200/70 bg-white/70 dark:border-slate-800/70 dark:bg-slate-950/10">
                <td className="px-4 py-3 font-medium">{e.what}</td>
                <td className="px-4 py-3">{e.who}</td>
                <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{e.when}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
