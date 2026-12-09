'use client'

import * as React from 'react'
import Link from 'next/link'
import { clsx } from 'clsx'
import { createProduct, type CreateState } from '@/app/(app)/products/new/actions'

type StepKey = 'basics' | 'classification' | 'content' | 'review'

const steps: Array<{ key: StepKey; label: string; hint: string }> = [
  { key: 'basics', label: 'Basics', hint: 'Naam + bedrijfscode' },
  { key: 'classification', label: 'Classificatie', hint: 'OSPI-categorie' },
  { key: 'content', label: 'Inhoud', hint: 'Beschrijving' },
  { key: 'review', label: 'Review', hint: 'Controleren & aanmaken' },
]

/** Which step holds the field OSPI complained about. */
const fieldStep: Record<string, StepKey> = {
  name: 'basics',
  companyCode: 'basics',
  companyProductId: 'basics',
  categoryCode: 'classification',
  description: 'content',
}

export type CategoryOption = { code: string; name: string; deprecated: boolean }

const inputCls =
  'w-full rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2.5 text-sm outline-none focus:border-brand-300 dark:border-slate-800/70 dark:bg-slate-900/30'

export function NewProductFlow({ companyCodes, categories }: { companyCodes: string[]; categories: CategoryOption[] }) {
  const [active, setActive] = React.useState<StepKey>('basics')
  const [state, action, pending] = React.useActionState<CreateState, FormData>(createProduct, {})
  const [idempotencyKey] = React.useState(() => crypto.randomUUID())

  const [form, setForm] = React.useState({
    name: '',
    companyCode: companyCodes[0] ?? '',
    companyProductId: '',
    categoryCode: '',
    description: '',
  })
  const [categoryQuery, setCategoryQuery] = React.useState('')

  React.useEffect(() => {
    if (state.field && fieldStep[state.field]) setActive(fieldStep[state.field])
  }, [state])

  const category = categories.find(c => c.code === form.categoryCode)
  const matches = React.useMemo(() => {
    const q = categoryQuery.trim().toLowerCase()
    const list = q ? categories.filter(c => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)) : categories
    return list.slice(0, 50)
  }, [categories, categoryQuery])

  const stepIndex = steps.findIndex(s => s.key === active)
  const go = (dir: -1 | 1) => {
    const next = steps[stepIndex + dir]
    if (next) setActive(next.key)
  }

  const noCodes = companyCodes.length === 0
  const ready = !!form.name.trim() && !!form.categoryCode && !noCodes

  return (
    <form action={action} className="space-y-6">
      {/* Every field travels with the form, whichever step is open. */}
      <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
      <input type="hidden" name="name" value={form.name} />
      <input type="hidden" name="companyCode" value={form.companyCode} />
      <input type="hidden" name="companyProductId" value={form.companyProductId} />
      <input type="hidden" name="categoryCode" value={form.categoryCode} />
      <input type="hidden" name="description" value={form.description} />

      <section className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-xs font-semibold text-brand-700 dark:text-brand-200">Catalogus</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">Nieuw product</h2>
          <p className="mt-1 max-w-3xl text-sm text-slate-600 dark:text-slate-300">
            Registreer een product in OSPI. De OSPI-code wordt bij het aanmaken uitgegeven en nooit hergebruikt.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/products"
            className="rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2 text-sm font-semibold shadow-sm hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30"
          >
            Annuleren
          </Link>
          <button
            type="submit"
            disabled={!ready || pending}
            className="rounded-xl2 bg-brand-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-50"
          >
            {pending ? 'Aanmaken…' : 'Aanmaken'}
          </button>
        </div>
      </section>

      {noCodes && (
        <p className="rounded-xl2 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
          Je bedrijf heeft nog geen actieve bedrijfscode. Vraag er eerst een aan in OSPI; zonder bedrijfscode kan OSPI geen productcode uitgeven.
        </p>
      )}
      {state.error && (
        <p role="alert" className="rounded-xl2 bg-rose-50 px-3 py-2 text-sm text-rose-800 dark:bg-rose-500/10 dark:text-rose-200">
          {state.error}
        </p>
      )}

      <div className="surface p-2">
        <div className="flex flex-col gap-2 md:flex-row md:flex-wrap">
          {steps.map(s => (
            <button
              type="button"
              key={s.key}
              onClick={() => setActive(s.key)}
              className={clsx(
                'rounded-xl2 px-3 py-2 text-left text-sm font-semibold',
                active === s.key
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-white/60 text-slate-700 hover:bg-white dark:bg-slate-900/30 dark:text-slate-100'
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <span>{s.label}</span>
                <span className={clsx('text-xs', active === s.key ? 'text-white/80' : 'text-slate-400')}>#{steps.indexOf(s) + 1}</span>
              </div>
              <div className={clsx('mt-0.5 text-xs', active === s.key ? 'text-white/80' : 'text-slate-500 dark:text-slate-400')}>
                {s.hint}
              </div>
            </button>
          ))}
        </div>
      </div>

      {active === 'basics' && (
        <div className="surface p-4">
          <h3 className="text-sm font-semibold tracking-tight">Basics</h3>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="space-y-2 md:col-span-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Naam</span>
              <input
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className={inputCls}
                placeholder="bv. Centrifugaalpomp 2,2 kW"
              />
            </label>
            <label className="space-y-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Bedrijfscode</span>
              <select
                value={form.companyCode}
                onChange={e => setForm(f => ({ ...f, companyCode: e.target.value }))}
                disabled={companyCodes.length < 2}
                className={inputCls}
              >
                {companyCodes.map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Eigen productnummer (optioneel)</span>
              <input
                value={form.companyProductId}
                onChange={e => setForm(f => ({ ...f, companyProductId: e.target.value.toUpperCase() }))}
                maxLength={8}
                pattern="[A-Z0-9]{1,8}"
                className={inputCls}
                placeholder="Leeg: OSPI kiest het volgende nummer"
              />
              <p className="text-xs text-slate-500 dark:text-slate-400">1 tot 8 tekens, A-Z en 0-9.</p>
            </label>
          </div>
        </div>
      )}

      {active === 'classification' && (
        <div className="surface p-4">
          <h3 className="text-sm font-semibold tracking-tight">OSPI-categorie</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            De categorie bepaalt het categorie-segment van de OSPI-code en welke attributen verplicht zijn.
          </p>
          <div className="mt-4 space-y-3">
            <input
              value={categoryQuery}
              onChange={e => setCategoryQuery(e.target.value)}
              className={inputCls}
              placeholder={`Zoek in ${categories.length} categorieën…`}
            />
            {category && (
              <p className="text-sm">
                Gekozen: <span className="font-semibold">{category.name}</span>{' '}
                <span className="font-mono text-xs text-slate-500">{category.code}</span>
              </p>
            )}
            <ul className="max-h-[360px] divide-y divide-slate-200/70 overflow-y-auto rounded-xl2 border border-slate-200/70 dark:divide-slate-800/70 dark:border-slate-800/70">
              {matches.map(c => (
                <li key={c.code}>
                  <button
                    type="button"
                    onClick={() => setForm(f => ({ ...f, categoryCode: c.code }))}
                    className={clsx(
                      'flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-900/40',
                      form.categoryCode === c.code && 'bg-brand-50 font-semibold dark:bg-slate-900/60'
                    )}
                  >
                    <span>
                      {c.name}
                      {c.deprecated && <span className="ml-2 text-xs text-amber-700 dark:text-amber-300">verouderd</span>}
                    </span>
                    <span className="font-mono text-xs text-slate-500">{c.code}</span>
                  </button>
                </li>
              ))}
              {matches.length === 0 && <li className="px-3 py-4 text-sm text-slate-500">Geen categorie gevonden.</li>}
            </ul>
          </div>
        </div>
      )}

      {active === 'content' && (
        <div className="surface p-4">
          <h3 className="text-sm font-semibold tracking-tight">Inhoud</h3>
          <label className="mt-4 block space-y-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Beschrijving (optioneel)</span>
            <textarea
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              rows={6}
              className={inputCls}
            />
          </label>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Attributen, documenten en het productpaspoort vul je in na het aanmaken, op de productpagina.
          </p>
        </div>
      )}

      {active === 'review' && (
        <div className="surface p-4">
          <h3 className="text-sm font-semibold tracking-tight">Review</h3>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl2 border border-slate-200/70 bg-white/60 p-4 text-sm dark:border-slate-800/70 dark:bg-slate-900/30">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Voorbeeld</p>
              <p className="mt-2 font-semibold">{form.name || <span className="text-rose-600">Naam ontbreekt</span>}</p>
              <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                OSPI-{form.companyCode || '????'}-{form.categoryCode || '??????'}-{form.companyProductId || 'volgende'}-0000-…
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-xl2 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-900/60 dark:text-slate-200">
                  {category?.name ?? 'Geen categorie'}
                </span>
                <span className="rounded-xl2 bg-brand-100 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:bg-slate-900/60 dark:text-brand-200">
                  Concept
                </span>
              </div>
            </div>
            <div className="rounded-xl2 border border-slate-200/70 bg-white/60 p-4 text-sm text-slate-600 dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-300">
              <p className="font-semibold text-slate-800 dark:text-slate-100">Wat er gebeurt</p>
              <ul className="mt-2 list-disc pl-5">
                <li>OSPI registreert het product en geeft meteen de OSPI-code uit (POST /products).</li>
                <li>Je gaat daarna naar de productpagina.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={stepIndex === 0}
          className={clsx(
            'rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2 text-sm font-semibold shadow-sm hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30',
            stepIndex === 0 && 'opacity-50 pointer-events-none'
          )}
        >
          Vorige
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={stepIndex === steps.length - 1}
          className={clsx(
            'rounded-xl2 bg-brand-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700',
            stepIndex === steps.length - 1 && 'opacity-50 pointer-events-none'
          )}
        >
          Volgende
        </button>
      </div>
    </form>
  )
}
