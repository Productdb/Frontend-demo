import { PageHeader } from '@/components/layout/PageHeader'

export default function DocumentsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Asset library"
        title="Documenten"
        subtitle="Secure documenten (datasheets, manuals, SDS) met versiebeheer en rechten."
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 surface p-4">
          <p className="text-sm font-semibold">Uploads</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">In MVP: upload + koppelen aan products. Later: OCR/metadata extraction.</p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {['Datasheet', 'Manual', 'Safety Data Sheet', 'Technical fiche'].map(x => (
              <div key={x} className="rounded-xl2 border border-slate-200/70 bg-white/70 p-4 dark:border-slate-800/70 dark:bg-slate-900/30">
                <p className="text-sm font-semibold">{x}</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">0 bestanden</p>
              </div>
            ))}
          </div>
        </div>
        <div className="surface p-4">
          <p className="text-sm font-semibold">Permissions</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Kies per partner welke doc types zichtbaar zijn.</p>
        </div>
      </div>
    </div>
  )
}
