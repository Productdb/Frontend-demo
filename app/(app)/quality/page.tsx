import { PageHeader } from '@/components/layout/PageHeader'
import { QualityBreakdown } from '@/components/widgets/QualityBreakdown'
import { qualityBreakdown } from '@/lib/mock/dashboard'

export default function QualityPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Data governance"
        title="Quality center"
        subtitle="Completeness, validatie, conflicts en bulk ‘fix flows’."
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 surface p-4">
          <p className="text-sm font-semibold">Fouten per type</p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {[
              { title: 'Schema errors', desc: 'Verplichte velden, OSPI-format, units.' },
              { title: 'Business rules', desc: 'Attributenkaart per categorie.' },
              { title: 'Conflicts', desc: 'Source-of-truth afwijkingen per veld.' },
              { title: 'Duplicates', desc: 'AI matching candidates + review.' },
            ].map(x => (
              <div key={x.title} className="rounded-xl2 border border-slate-200/70 bg-white/70 p-4 dark:border-slate-800/70 dark:bg-slate-900/30">
                <p className="text-sm font-semibold">{x.title}</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{x.desc}</p>
              </div>
            ))}
          </div>
        </div>
        <QualityBreakdown items={qualityBreakdown as any} />
      </div>
    </div>
  )
}
