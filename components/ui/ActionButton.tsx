'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import type { ActionResult } from '@/lib/ospi/actions'

/**
 * A button that runs a server action, then refreshes the page. With `askReason` it first asks
 * for a reason (OSPI requires one for e.g. rejecting a data proposal).
 */
export function ActionButton({
  action,
  children,
  className,
  confirm,
  askReason,
  reasonRequired,
  disabled,
}: {
  action: (reason?: string) => Promise<ActionResult<unknown>>
  children: React.ReactNode
  className?: string
  confirm?: string
  askReason?: string
  reasonRequired?: boolean
  disabled?: boolean
}) {
  const router = useRouter()
  const [pending, start] = React.useTransition()
  const [error, setError] = React.useState<string | null>(null)
  const [asking, setAsking] = React.useState(false)
  const [reason, setReason] = React.useState('')

  const run = (r?: string) =>
    start(async () => {
      setError(null)
      const res = await action(r)
      if (!res.ok) setError(res.error)
      else {
        setAsking(false)
        setReason('')
        router.refresh()
      }
    })

  if (asking) {
    return (
      <span className="inline-flex flex-col gap-1">
        <span className="inline-flex items-center gap-1">
          <input
            autoFocus
            value={reason}
            onChange={e => setReason(e.target.value)}
            placeholder={askReason}
            className="w-48 rounded-xl2 border border-slate-200/70 bg-white px-2 py-1 text-xs outline-none dark:border-slate-800/70 dark:bg-slate-900/30"
          />
          <button
            type="button"
            disabled={pending || (reasonRequired && reason.trim().length < 3)}
            onClick={() => run(reason.trim() || undefined)}
            className={className}
          >
            {pending ? '…' : 'OK'}
          </button>
          <button type="button" onClick={() => setAsking(false)} className="text-xs text-slate-500 hover:underline">
            Annuleer
          </button>
        </span>
        {error && <span className="text-xs text-rose-700 dark:text-rose-300">{error}</span>}
      </span>
    )
  }

  return (
    <span className="inline-flex flex-col gap-1">
      <button
        type="button"
        disabled={pending || disabled}
        className={`${className ?? ''} disabled:cursor-not-allowed disabled:opacity-50`}
        onClick={() => {
          if (askReason) return setAsking(true)
          if (confirm && !window.confirm(confirm)) return
          run()
        }}
      >
        {pending ? '…' : children}
      </button>
      {error && <span className="text-xs text-rose-700 dark:text-rose-300">{error}</span>}
    </span>
  )
}
