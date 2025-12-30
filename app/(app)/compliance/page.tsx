import { PageHeader } from '@/components/layout/PageHeader'

export default function CompliancePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="EU readiness"
        title="Compliance & DPP"
        subtitle="DPP readiness, certificaten, labels en bewijsdocumenten (MVP: handmatig)."
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 surface p-4">
          <p className="text-sm font-semibold">DPP overzicht</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Toon welke producten DPP verplicht hebben (per categorie) en welke velden ontbreken.
          </p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {[
              { title: 'Missing fields', desc: 'Materials, origin, recycling, repairability.' },
              { title: 'Policy rules', desc: 'Welke categorieën vallen onder EU verplichting.' },
            ].map(x => (
              <div key={x.title} className="rounded-xl2 border border-slate-200/70 bg-white/70 p-4 dark:border-slate-800/70 dark:bg-slate-900/30">
                <p className="text-sm font-semibold">{x.title}</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{x.desc}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="surface p-4">
          <p className="text-sm font-semibold">Certificaten</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Vervaldatums, bewijsdocumenten, alerts.
          </p>
        </div>
      </div>
    </div>
  )
}
