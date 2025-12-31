'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { BrandMark } from '@/components/brand/BrandMark'

export function AdminEnterClient() {
  const sp = useSearchParams()
  const next = sp.get('next') || '/admin'

  const enable = () => {
    // Demo-only: enable admin mode for this browser.
    document.cookie = `pdb_admin=1; path=/; max-age=${60 * 60 * 8}`
    window.location.href = next
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div className="flex items-center gap-3">
        <BrandMark collapsed={false} />
        <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:bg-slate-900/60 dark:text-brand-200">
          Admin access (demo)
        </span>
      </div>

      <div className="surface p-6">
        <h1 className="text-lg font-semibold">Admin paneel</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Dit is een demo-poort. In productie vervang je dit door echte auth (SSO/MFA/roles).
        </p>

        <div className="mt-5 flex flex-col gap-2">
          <button
            onClick={enable}
            className="inline-flex h-11 items-center justify-center rounded-xl2 bg-brand-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            Enable admin mode
          </button>

          <Link
            href="/dashboard"
            className="inline-flex h-11 items-center justify-center rounded-xl2 border border-slate-200/70 bg-white/70 px-4 text-sm font-semibold text-slate-700 hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-100"
          >
            Terug naar ProductDB dashboard
          </Link>
        </div>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        Tip: verwijder de cookie{' '}
        <code className="rounded bg-slate-100 px-1 py-0.5 dark:bg-slate-900/60">pdb_admin</code> om admin mode uit te zetten.
      </p>
    </div>
  )
}
