import { ActionList } from '@/components/widgets/ActionList'
import { PageHeader } from '@/components/layout/PageHeader'
import { actions } from '@/lib/mock/dashboard'

export default function InboxPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Work queue"
        title="Actie-inbox"
        subtitle="Alle validatiefouten, partner requests en AI-suggesties op één plek."
      />
      <ActionList items={actions as any} title="Open items" href="/inbox" />
      <div className="surface p-4">
        <p className="text-sm font-semibold">MVP-notes</p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Hier komt een echte workflow: toewijzen, comments, bulk acties en status per item.
        </p>
      </div>
    </div>
  )
}
