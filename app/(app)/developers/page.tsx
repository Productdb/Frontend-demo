import { PageHeader } from '@/components/layout/PageHeader'

export default function DevelopersPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="API"
        title="Developers"
        subtitle="API keys, scopes, usage en (optioneel) webhooks."
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 surface p-4">
          <p className="text-sm font-semibold">API keys</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">In MVP: aanmaken, roteren, scopes.</p>
          <div className="mt-4 rounded-xl2 border border-slate-200/70 bg-white/70 p-4 dark:border-slate-800/70 dark:bg-slate-900/30">
            <p className="text-sm font-semibold">Key • Entiteit Main</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Scopes: products:read, docs:read, dpp:read</p>
          </div>
        </div>
        <div className="surface p-4">
          <p className="text-sm font-semibold">Usage</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Calls/dag, errors, rate limits.</p>
        </div>
      </div>
    </div>
  )
}
