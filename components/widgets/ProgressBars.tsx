import { clsx } from 'clsx'

export function ProgressBars({
  title,
  items,
}: {
  title: string
  items: Array<{ label: string; value: number }>
}) {
  return (
    <div className="surface p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
        <span className="text-xs text-slate-500 dark:text-slate-400">Completeness</span>
      </div>

      <div className="mt-4 space-y-3">
        {items.map(i => (
          <div key={i.label}>
            <div className="mb-1 flex items-center justify-between">
              <p className="text-xs font-medium text-slate-700 dark:text-slate-200">{i.label}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{Math.round(i.value * 100)}%</p>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className={clsx('h-2 rounded-full bg-brand-600', i.value < 0.6 ? 'opacity-80' : '')}
                style={{ width: `${Math.round(i.value * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
