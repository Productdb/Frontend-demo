'use client'

import * as React from 'react'
import Link from 'next/link'
import { clsx } from 'clsx'

type StepKey = 'basics' | 'classification' | 'content' | 'documents' | 'compliance' | 'review'

const steps: Array<{ key: StepKey; label: string; hint: string }> = [
  { key: 'basics', label: 'Basics', hint: 'OSPI + title + status' },
  { key: 'classification', label: 'Classification', hint: 'Category + attribute model' },
  { key: 'content', label: 'Content', hint: 'Descriptions + media' },
  { key: 'documents', label: 'Documents', hint: 'Datasheets & manuals' },
  { key: 'compliance', label: 'Compliance & DPP', hint: 'Certificates + DPP fields' },
  { key: 'review', label: 'Review', hint: 'Validate & create' },
]

export function NewProductFlow() {
  const [active, setActive] = React.useState<StepKey>('basics')

  // MVP: static demo state (so you can wire this to your API later)
  const [form, setForm] = React.useState({
    title: 'Nieuw product (demo)',
    category: 'ELEC01',
    ospi: 'OSPI-PRODDB-ELEC01-00000001-0001-00000000-FFF',
    status: 'Concept',
    descriptionNl: '',
    descriptionEn: '',
  })

  const stepIndex = steps.findIndex(s => s.key === active)
  const go = (dir: -1 | 1) => {
    const next = steps[stepIndex + dir]
    if (next) setActive(next.key)
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-xs font-semibold text-brand-700 dark:text-brand-200">Catalogus</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">Nieuw product</h2>
          <p className="mt-1 max-w-3xl text-sm text-slate-600 dark:text-slate-300">
            MVP flow met tabs (statische data). Gebruik dit als basis om jouw echte create-product API te koppelen.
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
            onClick={() => alert('MVP demo: hook this up to createProduct()')}
            className="rounded-xl2 bg-brand-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            Aanmaken
          </button>
        </div>
      </section>

      <div className="surface p-2">
        <div className="flex flex-col gap-2 md:flex-row md:flex-wrap">
          {steps.map(s => (
            <button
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
            <label className="space-y-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Title</span>
              <input
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                className="w-full rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2.5 text-sm outline-none focus:border-brand-300 dark:border-slate-800/70 dark:bg-slate-900/30"
              />
            </label>
            <label className="space-y-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Status</span>
              <select
                value={form.status}
                onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                className="w-full rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2.5 text-sm outline-none hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30"
              >
                {['Concept', 'Active', 'Shared', 'Phased out'].map(s => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-2 md:col-span-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">OSPI code</span>
              <input
                value={form.ospi}
                onChange={e => setForm(f => ({ ...f, ospi: e.target.value }))}
                className="w-full rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2.5 text-sm outline-none focus:border-brand-300 dark:border-slate-800/70 dark:bg-slate-900/30"
              />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Placeholder: later genereer je OSPI automatisch (company code + category + free product id + checksum).
              </p>
            </label>
          </div>
        </div>
      )}

      {active === 'classification' && (
        <div className="surface p-4">
          <h3 className="text-sm font-semibold tracking-tight">Classification</h3>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="space-y-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Category (BBBBBB)</span>
              <select
                value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                className="w-full rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2.5 text-sm outline-none hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30"
              >
                {['ELEC01', 'PUMP02', 'HVAC10'].map(c => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Attribute model</span>
              <div className="rounded-xl2 border border-slate-200/70 bg-white/60 p-3 text-sm dark:border-slate-800/70 dark:bg-slate-900/30">
                MVP placeholder. Hier koppel je straks jouw attributenkaart (ETIM-achtig) per categorie.
              </div>
            </div>
          </div>
        </div>
      )}

      {active === 'content' && (
        <div className="surface p-4">
          <h3 className="text-sm font-semibold tracking-tight">Content</h3>
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <label className="space-y-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Description (NL)</span>
              <textarea
                value={form.descriptionNl}
                onChange={e => setForm(f => ({ ...f, descriptionNl: e.target.value }))}
                rows={6}
                className="w-full rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2.5 text-sm outline-none focus:border-brand-300 dark:border-slate-800/70 dark:bg-slate-900/30"
              />
            </label>
            <label className="space-y-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Description (EN)</span>
              <textarea
                value={form.descriptionEn}
                onChange={e => setForm(f => ({ ...f, descriptionEn: e.target.value }))}
                rows={6}
                className="w-full rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2.5 text-sm outline-none focus:border-brand-300 dark:border-slate-800/70 dark:bg-slate-900/30"
              />
            </label>
            <div className="rounded-xl2 border border-dashed border-slate-200/70 bg-white/40 p-4 text-sm text-slate-600 dark:border-slate-800/70 dark:bg-slate-900/20 dark:text-slate-300 lg:col-span-2">
              Media upload placeholder (post‑MVP: image uploads + alt text + variants).
            </div>
          </div>
        </div>
      )}

      {active === 'documents' && (
        <div className="surface p-4">
          <h3 className="text-sm font-semibold tracking-tight">Documents</h3>
          <div className="mt-4 rounded-xl2 border border-dashed border-slate-200/70 bg-white/40 p-4 text-sm text-slate-600 dark:border-slate-800/70 dark:bg-slate-900/20 dark:text-slate-300">
            Document upload placeholder. Post‑MVP: secure storage + versioning + permissions per partner.
          </div>
        </div>
      )}

      {active === 'compliance' && (
        <div className="surface p-4">
          <h3 className="text-sm font-semibold tracking-tight">Compliance & DPP</h3>
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl2 border border-slate-200/70 bg-white/60 p-4 text-sm dark:border-slate-800/70 dark:bg-slate-900/30">
              Certificates placeholder (CE, labels, validity).
            </div>
            <div className="rounded-xl2 border border-slate-200/70 bg-white/60 p-4 text-sm dark:border-slate-800/70 dark:bg-slate-900/30">
              DPP fields placeholder (materials, repairability, origin, sustainability).
            </div>
          </div>
        </div>
      )}

      {active === 'review' && (
        <div className="surface p-4">
          <h3 className="text-sm font-semibold tracking-tight">Review</h3>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl2 border border-slate-200/70 bg-white/60 p-4 text-sm dark:border-slate-800/70 dark:bg-slate-900/30">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Preview</p>
              <p className="mt-2 font-semibold">{form.title}</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{form.ospi}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-xl2 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-900/60 dark:text-slate-200">{form.category}</span>
                <span className="rounded-xl2 bg-brand-100 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:bg-slate-900/60 dark:text-brand-200">{form.status}</span>
              </div>
            </div>
            <div className="rounded-xl2 border border-slate-200/70 bg-white/60 p-4 text-sm dark:border-slate-800/70 dark:bg-slate-900/30">
              <p className="font-semibold">Dev notes</p>
              <ul className="mt-2 list-disc pl-5 text-sm text-slate-600 dark:text-slate-300">
                <li>Call POST /products (OSPI API) on “Aanmaken”.</li>
                <li>Redirect to /products/[id] on success.</li>
                <li>Persist drafts + validation errors to the Action Inbox.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <button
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
    </div>
  )
}
