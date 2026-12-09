import type { ReactNode } from 'react'
import { clsx } from 'clsx'

export const inputCls =
  'w-full rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2 text-sm outline-none focus:border-brand-300 dark:border-slate-800/70 dark:bg-slate-900/30'

export const primaryBtn =
  'inline-flex items-center justify-center rounded-xl2 bg-brand-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-50'

export const secondaryBtn =
  'inline-flex items-center justify-center rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-white disabled:opacity-50 dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-100'

export const dangerBtn =
  'inline-flex items-center justify-center rounded-xl2 border border-rose-200 bg-white/70 px-3 py-1.5 text-xs font-semibold text-rose-700 shadow-sm hover:bg-rose-50 disabled:opacity-50 dark:border-rose-500/30 dark:bg-slate-900/30 dark:text-rose-200'

export function Card({ title, subtitle, actions, children, className }: { title?: string; subtitle?: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={clsx('surface p-4', className)}>
      {(title || actions) && (
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            {title && <p className="text-sm font-semibold">{title}</p>}
            {subtitle && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{subtitle}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </div>
  )
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'brand' | 'good' | 'warn' | 'crit' }) {
  const cls = {
    neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-900/60 dark:text-slate-200',
    brand: 'bg-brand-100 text-brand-700 dark:bg-slate-900/60 dark:text-brand-200',
    good: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200',
    warn: 'bg-amber-100 text-amber-800 dark:bg-amber-500/10 dark:text-amber-200',
    crit: 'bg-rose-100 text-rose-800 dark:bg-rose-500/10 dark:text-rose-200',
  }[tone]
  return <span className={clsx('inline-flex rounded-xl2 px-2.5 py-1 text-xs font-semibold', cls)}>{children}</span>
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'error' | 'success' | 'warn'; children: ReactNode }) {
  const cls = {
    info: 'bg-slate-100 text-slate-700 dark:bg-slate-900/60 dark:text-slate-200',
    error: 'bg-rose-50 text-rose-800 dark:bg-rose-500/10 dark:text-rose-200',
    success: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200',
    warn: 'bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-200',
  }[tone]
  return (
    <div role={tone === 'error' ? 'alert' : undefined} className={clsx('rounded-xl2 px-3 py-2 text-sm', cls)}>
      {children}
    </div>
  )
}

export function NoAccess({ what, permission }: { what: string; permission: string }) {
  return (
    <Notice tone="warn">
      Je hebt geen toegang tot {what} in dit bedrijf (rechten nodig: <code>{permission}</code>). Vraag een eigenaar van het bedrijf om die rol.
    </Notice>
  )
}

export function Table({ head, children, empty }: { head: string[]; children: ReactNode; empty?: string | false }) {
  return (
    <div className="overflow-x-auto rounded-xl2 border border-slate-200/70 dark:border-slate-800/70">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900/40 dark:text-slate-400">
          <tr>
            {head.map(h => (
              <th key={h} className="px-4 py-3">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {empty ? (
            <tr>
              <td colSpan={head.length} className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                {empty}
              </td>
            </tr>
          ) : (
            children
          )}
        </tbody>
      </table>
    </div>
  )
}

export const rowCls =
  'border-t border-slate-200/70 bg-white/70 align-top hover:bg-slate-50/80 dark:border-slate-800/70 dark:bg-slate-950/10 dark:hover:bg-slate-900/40'

export const cellCls = 'px-4 py-3'
