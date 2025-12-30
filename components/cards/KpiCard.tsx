import { clsx } from 'clsx'
import type { Tone } from '@/lib/mock/dashboard'

const toneStyles: Record<Tone, { badge: string; ring: string }> = {
  default: { badge: 'bg-slate-100 text-slate-700 dark:bg-slate-900/60 dark:text-slate-200', ring: 'ring-slate-200/60 dark:ring-slate-800/60' },
  info: { badge: 'bg-brand-100 text-brand-700 dark:bg-slate-900/60 dark:text-brand-200', ring: 'ring-brand-200/50 dark:ring-brand-400/20' },
  warn: { badge: 'bg-amber-100 text-amber-800 dark:bg-amber-500/10 dark:text-amber-200', ring: 'ring-amber-200/50 dark:ring-amber-400/20' },
  crit: { badge: 'bg-rose-100 text-rose-800 dark:bg-rose-500/10 dark:text-rose-200', ring: 'ring-rose-200/50 dark:ring-rose-400/20' },
}

export function KpiCard({
  label,
  value,
  delta,
  tone = 'default',
}: {
  label: string
  value: string
  delta: string
  tone?: Tone
}) {
  const t = toneStyles[tone]
  return (
    <div className={clsx('surface p-4 ring-1', t.ring)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
        </div>
        <span className={clsx('rounded-xl2 px-2.5 py-1 text-xs font-semibold', t.badge)}>{delta}</span>
      </div>
    </div>
  )
}
