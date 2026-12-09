import { ActionButton } from '@/components/ui/ActionButton'
import { dangerBtn, secondaryBtn } from '@/components/ui/kit'
import { partnerAction } from '@/app/(app)/partners/actions'
import { partnerActionLabels } from '@/lib/ospi/format'
import type { PartnerConnectionView } from '@/lib/ospi/types'

const WITH_REASON = new Set(['REJECT', 'SUSPEND', 'TERMINATE'])
const DANGER = new Set(['REJECT', 'TERMINATE', 'WITHDRAW'])

export function PartnerActions({ c }: { c: PartnerConnectionView }) {
  if (c.allowedActions.length === 0) return null
  return (
    <div className="flex flex-wrap gap-2">
      {c.allowedActions.map(a => (
        <ActionButton
          key={a}
          action={partnerAction.bind(null, c.id, a)}
          className={DANGER.has(a) ? dangerBtn : secondaryBtn}
          askReason={WITH_REASON.has(a) ? 'Reden (zichtbaar voor hen, optioneel)' : undefined}
          confirm={a === 'TERMINATE' ? `Verbinding met ${c.partner.name} beëindigen?` : undefined}
        >
          {partnerActionLabels[a] ?? a}
        </ActionButton>
      ))}
    </div>
  )
}
