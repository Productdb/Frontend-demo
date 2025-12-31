'use client'

import * as React from 'react'
import { AlertTriangle, X, Pencil } from 'lucide-react'
import { useSupportMode } from '@/components/support/SupportContext'

export function SupportBanner() {
  const { mode, stop, updateReason } = useSupportMode()
  if (!mode || !mode.enabled) return null

  return (
    <div className="border-b border-brand-200/60 bg-brand-50/70 px-4 py-3 text-sm text-brand-900 dark:border-brand-400/20 dark:bg-slate-900/40 dark:text-brand-100">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl2 bg-white/70 text-brand-700 shadow-sm dark:bg-slate-950/20 dark:text-brand-200">
            <AlertTriangle className="h-4 w-4" />
          </span>
          <div>
            <p className="font-semibold">Support Mode</p>
            <p className="text-xs text-brand-800/80 dark:text-brand-100/80">
              {mode.tenantName} · reason: <span className="font-semibold">{mode.reason}</span>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              const r = window.prompt('Update reason for Support Mode', mode.reason)
              if (r) updateReason(r)
            }}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl2 border border-brand-200/60 bg-white/70 px-4 text-sm font-semibold text-brand-900 hover:bg-white dark:border-brand-400/20 dark:bg-slate-950/20 dark:text-brand-100"
          >
            <Pencil className="h-4 w-4" />
            Change reason
          </button>
          <button
            onClick={stop}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl2 bg-brand-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            <X className="h-4 w-4" />
            Stop
          </button>
        </div>
      </div>
    </div>
  )
}
