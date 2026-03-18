import { PageHeader } from '@/components/layout/PageHeader'

export const dynamic = 'force-dynamic'

// Next.js (v15+) may provide `params` as an async value in Server Components.
// See: https://nextjs.org/docs/messages/sync-dynamic-apis
export default async function PartnerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Partner"
        title={`Partner ${id}`}
        subtitle="Permissies, datagroepen, entiteiten en audit (MVP)."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 surface p-4">
          <p className="text-sm font-semibold">Datatoegang</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Configureer welke field groups deze partner mag zien (Public, Partner, Contractual...).
          </p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {['Public product info', 'Documents', 'Certificates', 'DPP fields'].map(x => (
              <div key={x} className="rounded-xl2 border border-slate-200/70 bg-white/70 p-4 dark:border-slate-800/70 dark:bg-slate-900/30">
                <p className="text-sm font-semibold">{x}</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Scope: read</p>
              </div>
            ))}
          </div>
        </div>
        <div className="surface p-4">
          <p className="text-sm font-semibold">Requests</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Pending field access request: Documents.</p>
          <div className="mt-4 flex gap-2">
            <button className="rounded-xl2 bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700">Approve</button>
            <button className="rounded-xl2 border border-slate-200/70 bg-white/70 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-100">Reject</button>
          </div>
        </div>
      </div>
    </div>
  )
}
