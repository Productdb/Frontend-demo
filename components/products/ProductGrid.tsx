'use client'

import * as React from 'react'
import Link from 'next/link'
import { clsx } from 'clsx'
import { Search, SlidersHorizontal, CheckSquare, Square } from 'lucide-react'
import type { Product } from '@/lib/mock/products'
import { parseOspiCode } from '@/lib/ospi/parse'

function CompletenessBadge({ value }: { value: number }) {
  const pct = Math.round(value * 100)
  const tone = value >= 0.8 ? 'good' : value >= 0.6 ? 'warn' : 'crit'
  const cls =
    tone === 'good'
      ? 'bg-brand-100 text-brand-700 dark:bg-slate-900/60 dark:text-brand-200'
      : tone === 'warn'
        ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/10 dark:text-amber-200'
        : 'bg-rose-100 text-rose-800 dark:bg-rose-500/10 dark:text-rose-200'
  return <span className={clsx('rounded-xl2 px-2.5 py-1 text-xs font-semibold', cls)}>{pct}%</span>
}

export function ProductGrid({ items }: { items: Product[] }) {
  const [q, setQ] = React.useState('')
  const [status, setStatus] = React.useState<'All' | Product['status']>('All')
  const [selected, setSelected] = React.useState<Record<string, boolean>>({})

  const filtered = React.useMemo(() => {
    return items.filter(p => {
      const parsed = parseOspiCode(q)
      const qHead = parsed.headCode
      const matchQ =
        q.trim() === '' ||
        p.title.toLowerCase().includes(q.toLowerCase()) ||
        p.headCode.toLowerCase().includes(q.toLowerCase()) ||
        (qHead ? p.headCode.toLowerCase().includes(qHead.toLowerCase()) : false) ||
        p.uuid.toLowerCase().includes(q.toLowerCase())
      const matchStatus = status === 'All' || p.status === status
      return matchQ && matchStatus
    })
  }, [items, q, status])

  const selectedIds = React.useMemo(
    () => Object.entries(selected).filter(([, v]) => v).map(([id]) => id),
    [selected]
  )

  const toggleAll = () => {
    if (selectedIds.length === filtered.length) {
      setSelected({})
    } else {
      const next: Record<string, boolean> = {}
      filtered.forEach(p => (next[p.id] = true))
      setSelected(next)
    }
  }

  return (
    <div className="space-y-4">
      <div className="surface p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 items-center gap-2">
            <div className="relative w-full max-w-[560px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder="Zoek op titel, head OSPI-code, UUID (of plak een volledige OSPI-code)…"
                className="w-full rounded-xl2 border border-slate-200/70 bg-white/70 px-10 py-2.5 text-sm outline-none placeholder:text-slate-400 focus:border-brand-300 focus:bg-white dark:border-slate-800/70 dark:bg-slate-900/30"
              />
            </div>
            <button className="hidden items-center gap-2 rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-100 md:inline-flex">
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={status}
              onChange={e => setStatus(e.target.value as any)}
              className="rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2 text-sm shadow-sm outline-none hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30"
            >
              {['All', 'Concept', 'Active', 'Shared', 'Phased out'].map(s => (
                <option key={s} value={s}>
                  {s === 'All' ? 'Alle statussen' : s}
                </option>
              ))}
            </select>
            <Link
              href="/products/new"
              className="inline-flex items-center justify-center rounded-xl2 bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
            >
              Nieuw product
            </Link>
          </div>
        </div>

        {selectedIds.length > 0 && (
          <div className="mt-4 flex flex-col gap-2 rounded-xl2 border border-brand-200/60 bg-brand-50 p-3 text-sm dark:border-brand-400/20 dark:bg-slate-900/40 md:flex-row md:items-center md:justify-between">
            <div className="font-medium text-brand-900 dark:text-brand-100">
              {selectedIds.length} geselecteerd
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="rounded-xl2 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:bg-slate-900/40 dark:text-slate-100">
                Assign
              </button>
              <button className="rounded-xl2 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:bg-slate-900/40 dark:text-slate-100">
                Export
              </button>
              <button className="rounded-xl2 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:bg-slate-900/40 dark:text-slate-100">
                Validate
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900/40 dark:text-slate-400">
              <tr>
                <th className="w-[56px] px-4 py-3">
                  <button
                    onClick={toggleAll}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl2 border border-slate-200/70 bg-white/70 text-slate-600 hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-200"
                    aria-label="Select all"
                  >
                    {selectedIds.length === filtered.length && filtered.length > 0 ? (
                      <CheckSquare className="h-4 w-4" />
                    ) : (
                      <Square className="h-4 w-4" />
                    )}
                  </button>
                </th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Categorie</th>
                <th className="px-4 py-3">Variants</th>
                <th className="px-4 py-3">Completeness</th>
                <th className="px-4 py-3">Issues</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Updated</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => {
                const isSel = !!selected[p.id]
                return (
                  <tr
                    key={p.id}
                    className={clsx(
                      'border-t border-slate-200/70 bg-white/70 hover:bg-slate-50/80 dark:border-slate-800/70 dark:bg-slate-950/10 dark:hover:bg-slate-900/40',
                      isSel && 'bg-brand-50/70 dark:bg-slate-900/50'
                    )}
                  >
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setSelected(s => ({ ...s, [p.id]: !s[p.id] }))}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl2 border border-slate-200/70 bg-white/70 text-slate-600 hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-200"
                        aria-label="Select row"
                      >
                        {isSel ? <CheckSquare className="h-4 w-4" /> : <Square className="h-4 w-4" />}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/products/${p.id}`} className="block">
                        <p className="font-semibold">{p.title}</p>
                        <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                          {p.headCode}
                        </p>
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-xl2 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-900/60 dark:text-slate-200">
                        {p.category}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{p.variantCount}</span>
                      <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">via API</span>
                    </td>
                    <td className="px-4 py-3">
                      <CompletenessBadge value={p.completeness} />
                    </td>
                    <td className="px-4 py-3">
                      <span className={clsx('text-sm font-semibold', p.issues === 0 ? 'text-slate-500 dark:text-slate-400' : 'text-rose-700 dark:text-rose-200')}>
                        {p.issues}
                      </span>
                    </td>
                    <td className="px-4 py-3">{p.status}</td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{p.updatedAt}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-slate-200/70 bg-white/50 px-4 py-3 text-sm text-slate-600 dark:border-slate-800/70 dark:bg-slate-950/10 dark:text-slate-300">
          <p>{filtered.length} producten</p>
          <div className="flex gap-2">
            <button className="rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2 text-xs font-semibold shadow-sm hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30">Vorige</button>
            <button className="rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2 text-xs font-semibold shadow-sm hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30">Volgende</button>
          </div>
        </div>
      </div>
    </div>
  )
}
