import { KpiCard } from '@/components/cards/KpiCard'
import { ActionList } from '@/components/widgets/ActionList'
import { QualityBreakdown } from '@/components/widgets/QualityBreakdown'
import { Feed } from '@/components/widgets/Feed'
import { kpis, actions, qualityBreakdown, partnerActivity } from '@/lib/mock/dashboard'

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold text-brand-700 dark:text-brand-200">ProductDB • MVP</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">Overzicht</h2>
          <p className="mt-1 max-w-[72ch] text-sm text-slate-600 dark:text-slate-300">
            Een open OSPI-dashboard dat productdata, kwaliteit en compliance zichtbaar maakt — klaar voor meerdere softwareleveranciers.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="rounded-xl2 bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700">
            Nieuw product
          </button>
          <button className="rounded-xl2 border border-slate-200/70 bg-white/70 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-100">
            Partner uitnodigen
          </button>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map(k => (
          <KpiCard key={k.label} label={k.label} value={k.value} delta={k.delta} tone={(k as any).tone ?? 'default'} />
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ActionList items={actions as any} />
        </div>
        <div className="space-y-6">
          <QualityBreakdown items={qualityBreakdown as any} />
          <Feed title="Partner activity" items={partnerActivity as any} href="/partners" />
        </div>
      </section>

      <section className="surface p-4">
        <h2 className="text-sm font-semibold">Wat zit er in de MVP</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="rounded-xl2 border border-slate-200/70 bg-white/70 p-4 dark:border-slate-800/70 dark:bg-slate-900/30">
            <p className="text-sm font-semibold">Product registry</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              OSPI-code(s), UUID, historiek, status en basisvelden.
            </p>
          </div>
          <div className="rounded-xl2 border border-slate-200/70 bg-white/70 p-4 dark:border-slate-800/70 dark:bg-slate-900/30">
            <p className="text-sm font-semibold">Quality center</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Completeness, validatie, conflicts en bulk workflows.
            </p>
          </div>
          <div className="rounded-xl2 border border-slate-200/70 bg-white/70 p-4 dark:border-slate-800/70 dark:bg-slate-900/30">
            <p className="text-sm font-semibold">Compliance & DPP</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              DPP readiness, certificaten, secure documenten en audit.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
