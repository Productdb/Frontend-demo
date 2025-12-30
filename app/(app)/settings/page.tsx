import { PageHeader } from '@/components/layout/PageHeader'

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Instellingen"
        subtitle="Bedrijf, entiteiten, gebruikers, rollen en branding."
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 surface p-4">
          <p className="text-sm font-semibold">Branding</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Logo’s staan in /public/brand. Primary theme = blauw.</p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {['Company profile', 'Entities', 'Users & roles', 'Field groups'].map(x => (
              <div key={x} className="rounded-xl2 border border-slate-200/70 bg-white/70 p-4 dark:border-slate-800/70 dark:bg-slate-900/30">
                <p className="text-sm font-semibold">{x}</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">MVP placeholder</p>
              </div>
            ))}
          </div>
        </div>
        <div className="surface p-4">
          <p className="text-sm font-semibold">Security</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">MFA, password policy, session settings.</p>
        </div>
      </div>
    </div>
  )
}
