import { clsx } from 'clsx'

export function AdminKpiCard({
  label,
  value,
  hint,
  trend,
  className,
}: {
  label: string
  value: number | string
  hint?: string
  trend?: string
  className?: string
}) {
  return (
    <div className={clsx('surface p-4', className)}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{label}</p>
        {trend ? (
          <span className="rounded-full bg-brand-50 px-2 py-1 text-xs font-semibold text-brand-700 dark:bg-slate-900/60 dark:text-brand-200">{trend}</span>
        ) : null}
      </div>
      <div className="mt-2 text-2xl font-semibold tracking-tight">{value}</div>
      {hint ? <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p> : null}
    </div>
  )
}
