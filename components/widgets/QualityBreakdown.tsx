import { clsx } from 'clsx'

export function QualityBreakdown({
  items,
}: {
  items: Array<{ label: string; value: number }>
}) {
  return (
    <div className="surface p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Data completeness</h2>
        <span className="rounded-xl2 bg-brand-100 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:bg-slate-900/60 dark:text-brand-200">
          MVP
        </span>
      </div>

      <div className="mt-4 space-y-3">
        {items.map(it => (
          <div key={it.label} className="space-y-1">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">{it.label}</p>
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                {Math.round(it.value * 100)}%
              </p>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-900/60">
              <div
                className={clsx('h-2 rounded-full',
                  it.value >= 0.8 ? 'bg-brand-600' : it.value >= 0.6 ? 'bg-amber-500' : 'bg-rose-500'
                )}
                style={{ width: `${Math.round(it.value * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
