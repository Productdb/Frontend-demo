import Link from 'next/link'
import { PageHeader } from '@/components/layout/PageHeader'

const partners = [
  { id: 'par_1', name: 'Groothandel X', role: 'Wholesaler', status: 'Pending fields request' },
  { id: 'par_2', name: 'Retailer Y', role: 'Retailer', status: 'Active' },
  { id: 'par_3', name: 'App Z', role: 'Developer / App', status: 'Active' },
]

export default function PartnersPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Network"
        title="Partners"
        subtitle="Connecties, permissies en data-deling (zonder commerce in MVP)."
      />

      <div className="surface overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900/40 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Partner</th>
              <th className="px-4 py-3">Rol</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {partners.map(p => (
              <tr key={p.id} className="border-t border-slate-200/70 bg-white/70 hover:bg-slate-50/80 dark:border-slate-800/70 dark:bg-slate-950/10 dark:hover:bg-slate-900/40">
                <td className="px-4 py-3">
                  <Link href={`/partners/${p.id}`} className="font-semibold">
                    {p.name}
                  </Link>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">2 entiteiten • field groups: Public + Partner</p>
                </td>
                <td className="px-4 py-3">{p.role}</td>
                <td className="px-4 py-3">{p.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
