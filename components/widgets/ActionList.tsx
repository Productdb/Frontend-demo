import Link from 'next/link'
import { clsx } from 'clsx'

type Severity = 'Critical' | 'High' | 'Medium' | 'Low'

const sevStyles: Record<Severity, string> = {
  Critical: 'bg-rose-100 text-rose-800 dark:bg-rose-500/10 dark:text-rose-200',
  High: 'bg-amber-100 text-amber-800 dark:bg-amber-500/10 dark:text-amber-200',
  Medium: 'bg-brand-100 text-brand-700 dark:bg-slate-900/60 dark:text-brand-200',
  Low: 'bg-slate-100 text-slate-700 dark:bg-slate-900/60 dark:text-slate-200',
}

export function ActionList({
  items,
  title = 'Requires your action',
  href = '/inbox',
}: {
  items: Array<{ id: string; severity: Severity; title: string; meta: string; cta: string }>
  title?: string
  href?: string
}) {
  return (
    <div className="surface p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">{title}</h2>
        <Link href={href} className="text-xs font-semibold text-brand-700 hover:underline dark:text-brand-200">
          Alles bekijken
        </Link>
      </div>

      <div className="mt-4 space-y-3">
        {items.map(it => (
          <div key={it.id} className="rounded-xl2 border border-slate-200/70 bg-white/70 p-3 dark:border-slate-800/70 dark:bg-slate-900/30">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className={clsx('rounded-xl2 px-2 py-0.5 text-xs font-semibold', sevStyles[it.severity])}>
                    {it.severity}
                  </span>
                  <p className="truncate text-sm font-semibold">{it.title}</p>
                </div>
                <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">{it.meta}</p>
              </div>
              <button className="rounded-xl2 bg-brand-600 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-700">
                {it.cta}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
