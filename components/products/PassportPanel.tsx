'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { createPassport, publishPassport, savePassportDraft, type Problem } from '@/app/(app)/products/[id]/actions'
import { ListEditor } from './ListEditor'
import type { DppField, DppProfileView, PassportView } from '@/lib/ospi/types'

const inputClass =
  'w-full rounded-xl2 border border-slate-200/70 bg-white/80 px-2.5 py-1.5 text-sm outline-none focus:border-brand-300 focus:bg-white dark:border-slate-800/70 dark:bg-slate-900/30'
const button =
  'rounded-xl2 bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60'
const ghost =
  'rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-1.5 text-sm font-semibold shadow-sm hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30'

/** Filled from the product's versions and calculations (tab Versies, samenstelling & CO₂). */
const FROM_VERSIONS = new Set(['materials.composition', 'sustainability.carbon_footprint_kg_co2e', 'sustainability.carbon_footprint_method'])

/** A value taken over from the versions tab, as read-only text. */
function derivedText(key: string, v: unknown): string {
  if (v === null || v === undefined || v === '') return ''
  if (key === 'materials.composition' && Array.isArray(v)) {
    return v
      .map(i => {
        const o = (i ?? {}) as { material?: string; share_percent?: number }
        return `${o.material ?? '?'} ${o.share_percent ?? '?'}%`
      })
      .join(' · ')
  }
  if (key === 'sustainability.carbon_footprint_kg_co2e') return `${v} kg CO₂e`
  return String(v)
}

const label = (l: Record<string, string> | null | undefined, fallback: string) => (l && (l.nl || l.en || Object.values(l)[0])) || fallback

/** A stored passport value as form text. */
function textOf(f: DppField, v: unknown): string {
  if (v === null || v === undefined) return ''
  const t = f.spec.dataType
  if (t === 'ARRAY' || t === 'OBJECT') return JSON.stringify(v, null, 2)
  if (t === 'MEASUREMENT' && typeof v === 'object') {
    const m = v as { value?: unknown; unit?: unknown }
    return `${m.value ?? ''} ${m.unit ?? ''}`.trim()
  }
  if (t === 'TEXT' && typeof v === 'object') {
    const o = v as Record<string, string>
    return o.nl ?? o.en ?? Object.values(o)[0] ?? ''
  }
  return String(v)
}

/** Form text → passport value; null clears the field. Unparsable text goes as-is so OSPI explains. */
function valueOf(f: DppField, text: string, before: unknown): unknown {
  const t = text.trim()
  if (t === '') return null
  switch (f.spec.dataType) {
    case 'BOOLEAN':
      return t === 'true'
    case 'INTEGER':
    case 'DECIMAL': {
      const n = Number(t.replace(',', '.'))
      return Number.isFinite(n) ? (f.spec.dataType === 'INTEGER' ? Math.trunc(n) : n) : t
    }
    case 'MEASUREMENT': {
      const m = t.match(/^(-?[\d.,]+)\s*(.*)$/)
      if (!m) return t
      return { value: Number(m[1].replace(',', '.')), unit: m[2] || f.spec.rules?.unit || 'kg' }
    }
    case 'TEXT':
      if (f.spec.rules?.localizable) {
        const prev = before && typeof before === 'object' ? (before as Record<string, string>) : {}
        return { ...prev, nl: t }
      }
      return t
    case 'ARRAY':
    case 'OBJECT':
      try {
        const v = JSON.parse(t)
        // Rows added but left empty are not data.
        if (Array.isArray(v)) {
          const rows = v.filter(r => !(r && typeof r === 'object' && Object.keys(r).length === 0))
          return rows.length ? rows : null
        }
        return v
      } catch {
        return t
      }
    default:
      return t
  }
}

function hint(f: DppField): string | null {
  const t = f.spec.dataType
  if (t === 'ARRAY') {
    if (f.spec.rules?.items?.rules?.fields) return 'Voeg rijen toe, of plak een lijst in JSON.'
    return 'Lijst in JSON'
  }
  if (t === 'MEASUREMENT') return 'Getal met eenheid, bv. 1.2 kg'
  if (f.spec.rules?.pattern === '[A-Z]{2}') return 'Landcode, bv. BE'
  return null
}

const statusLabels: Record<string, string> = {
  DRAFT: 'Concept',
  PUBLISHED: 'Gepubliceerd',
  SUPERSEDED: 'Vervangen',
  SUSPENDED: 'Opgeschort',
}

/**
 * The product's Digital Product Passport: create it, fill the profile's fields (saved to the
 * draft), see what is still missing and publish.
 */
const HIDDEN_SECTIONS = new Set(['certificates', 'documentation'])

export function PassportPanel({
  productId,
  passport,
  profile,
  dppRequired,
  dppDeadline,
}: {
  productId: string
  passport: PassportView | null
  profile: DppProfileView | null
  /** Unknown (undefined) leaves the obligation line out. */
  dppRequired?: boolean
  dppDeadline?: string | null
}) {
  const router = useRouter()
  const [busy, setBusy] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [problems, setProblems] = React.useState<Problem[]>([])
  const [values, setValues] = React.useState<Record<string, string>>({})
  const [notice, setNotice] = React.useState<string | null>(null)

  const run = async (what: string, fn: () => Promise<{ ok: true } | { ok: false; error: string; problems: Problem[] }>, done: string) => {
    setBusy(what)
    setError(null)
    setProblems([])
    setNotice(null)
    const res = await fn()
    setBusy(null)
    if (!res.ok) {
      setError(res.error)
      setProblems(res.problems)
      return false
    }
    setNotice(done)
    router.refresh()
    return true
  }

  const obligation = dppRequired === undefined ? null : dppRequired ? (
    <p className="text-sm text-amber-800 dark:text-amber-200">
      Een DPP is verplicht voor deze categorie{dppDeadline ? ` vanaf ${new Date(dppDeadline).toLocaleDateString('nl-BE')}` : ''}.
    </p>
  ) : (
    <p className="text-sm text-slate-600 dark:text-slate-300">Een DPP is (nog) niet verplicht voor deze categorie, maar je kan er al een maken.</p>
  )

  if (!passport) {
    return (
      <div className="surface space-y-3 p-4">
        <h3 className="text-sm font-semibold">Digital Product Passport</h3>
        {obligation}
        <p className="text-sm text-slate-600 dark:text-slate-300">Dit product heeft nog geen paspoort.</p>
        {error && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{error}</p>}
        <button className={button} disabled={busy !== null} onClick={() => run('create', () => createPassport(productId), 'Paspoort aangemaakt.')}>
          {busy === 'create' ? 'Aanmaken…' : 'Paspoort aanmaken'}
        </button>
      </div>
    )
  }

  const data = (passport.draft?.data ?? passport.published?.data ?? {}) as Record<string, Record<string, unknown>>
  const v = passport.validation
  // Certificates and documents have their own tabs; the passport page shows them from there.
  const sections = (profile?.definition.sections ?? []).filter(s => !HIDDEN_SECTIONS.has(s.key))
  const keyOf = (s: string, f: string) => `${s}.${f}`
  const changed = sections.flatMap(s =>
    s.fields
      .filter(f => values[keyOf(s.key, f.key)] !== undefined && values[keyOf(s.key, f.key)] !== textOf(f, data[s.key]?.[f.key]))
      .map(f => ({ s: s.key, f }))
  )

  const save = () => {
    const patch: Record<string, Record<string, unknown>> = {}
    for (const { s, f } of changed) {
      patch[s] = { ...(patch[s] ?? {}), [f.key]: valueOf(f, values[keyOf(s, f.key)], data[s]?.[f.key]) }
    }
    return run('save', () => savePassportDraft(productId, patch), 'Concept opgeslagen.').then(ok => ok && setValues({}))
  }

  const issueFor = (path: string) =>
    problems.find(p => p.path === path || p.path.startsWith(`${path}.`) || p.path.startsWith(`${path}[`)) ??
    v?.errors.find(e => e.path === path)

  return (
    <div className="space-y-4">
      <div className="surface space-y-3 p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold">Digital Product Passport</h3>
            {obligation}
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Gepubliceerd: {passport.published ? `versie ${passport.published.version} (${statusLabels[passport.published.status] ?? passport.published.status})` : 'nog niet'}
              {passport.draft ? ` · concept versie ${passport.draft.version} staat klaar` : ''}
            </p>
            {passport.published && (
              <a href={passport.publicUrl} target="_blank" rel="noreferrer" className="block break-all text-xs text-brand-700 hover:underline dark:text-brand-200">
                {passport.publicUrl}
              </a>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {changed.length > 0 && (
              <button className={ghost} disabled={busy !== null} onClick={() => setValues({})}>
                Annuleren
              </button>
            )}
            <button className={ghost} disabled={busy !== null || changed.length === 0} onClick={save}>
              {busy === 'save' ? 'Opslaan…' : changed.length > 0 ? `${changed.length} opslaan` : 'Opgeslagen'}
            </button>
            <button
              className={button}
              disabled={busy !== null || changed.length > 0 || (!passport.draft && !passport.published) || v?.publishable === false}
              title={changed.length > 0 ? 'Sla eerst je wijzigingen op.' : !passport.draft && !passport.published ? 'Er is geen concept om te publiceren.' : !passport.draft ? 'Publiceert opnieuw met de laatste samenstelling en CO₂ uit Versies.' : undefined}
              onClick={() => run('publish', () => publishPassport(productId), 'Paspoort gepubliceerd.')}
            >
              {busy === 'publish' ? 'Publiceren…' : 'Publiceren'}
            </button>
          </div>
        </div>
        {v && (
          <div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600 dark:text-slate-300">
                Volledigheid ({v.completeness.requiredFilled}/{v.completeness.requiredTotal} verplicht)
              </span>
              <span className="font-semibold">{v.completeness.percent}%</span>
            </div>
            <div className="mt-1 h-2 w-full rounded-full bg-slate-200/80 dark:bg-slate-800/80">
              <div className="h-2 rounded-full bg-brand-600" style={{ width: `${v.completeness.percent}%` }} />
            </div>
            {v.errors.length > 0 && (
              <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-rose-700 dark:text-rose-300">
                {v.errors.map((e, i) => (
                  <li key={i}>
                    {e.path}: {FROM_VERSIONS.has(e.path) ? 'vul dit in bij Versies, samenstelling & CO₂ en publiceer die versie.' : e.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {error && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{error}</p>}
        {notice && <p className="text-sm text-emerald-700 dark:text-emerald-300">{notice}</p>}
      </div>

      <p className="surface p-4 text-sm text-slate-600 dark:text-slate-300">
        Elk gegeven vul je op één plaats in. Samenstelling en CO₂ komen uit de tab Versies, samenstelling &amp; CO₂; certificaten en documenten uit hun eigen tabs.
        Bij het publiceren neemt het paspoort de gepubliceerde samenstelling en CO₂ automatisch over. De overige cijfers hier (recyclage, energieklasse, levensduur,
        repareerbaarheid) verschijnen op de paspoortpagina onder Duurzaamheid.
      </p>

      {sections.length === 0 && (
        <div className="surface p-4 text-sm text-slate-600 dark:text-slate-300">Het DPP-profiel kon niet geladen worden.</div>
      )}

      {sections.map(s => (
        <div key={s.key} className="surface p-4">
          <h3 className="text-sm font-semibold">{label(s.label, s.key)}</h3>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            {s.fields.map(f => {
              const k = keyOf(s.key, f.key)
              const before = data[s.key]?.[f.key]
              const text = values[k] ?? textOf(f, before)
              const set = (t: string) => setValues(prev => ({ ...prev, [k]: t }))
              const issue = issueFor(k)
              const t = f.spec.dataType
              if (FROM_VERSIONS.has(k)) {
                const shown = derivedText(k, before)
                return (
                  <div key={k} className={t === 'ARRAY' ? 'md:col-span-2' : undefined}>
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {label(f.label, f.key)}
                      {f.required && <span className="ml-1 text-amber-700">*</span>}
                    </span>
                    <div className="mt-1 rounded-xl2 border border-dashed border-slate-200/70 bg-slate-50/70 px-2.5 py-1.5 text-sm dark:border-slate-800/70 dark:bg-slate-900/30">
                      {shown || <span className="text-slate-400">Nog niets gepubliceerd</span>}
                    </div>
                    <span className="mt-0.5 block text-xs text-slate-400">
                      Komt automatisch uit de tab Versies, samenstelling &amp; CO₂ (gepubliceerde versie en berekening).
                    </span>
                    {issue && (
                      <span className="mt-0.5 block text-xs text-rose-700 dark:text-rose-300">
                        {k === 'materials.composition'
                          ? 'Vul de samenstelling in bij Versies, samenstelling & CO₂ en publiceer die versie.'
                          : issue.message}
                      </span>
                    )}
                  </div>
                )
              }
              const options = (f.spec.rules?.options ?? []) as { code: string; labels?: Record<string, string> }[]
              // A list holds several inputs and buttons, so it cannot sit inside one <label>.
              const Wrap = t === 'ARRAY' ? 'div' : 'label'
              return (
                <Wrap key={k} className={t === 'ARRAY' || t === 'TEXT' ? 'md:col-span-2' : undefined}>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {label(f.label, f.key)}
                    {f.required && <span className="ml-1 text-amber-700">*</span>}
                    {f.audience === 'RESTRICTED' && <span className="ml-1 font-normal text-slate-400">(niet publiek)</span>}
                  </span>
                  <div className="mt-1">
                    {t === 'BOOLEAN' ? (
                      <select value={text} onChange={e => set(e.target.value)} className={inputClass}>
                        <option value="">—</option>
                        <option value="true">Ja</option>
                        <option value="false">Nee</option>
                      </select>
                    ) : t === 'ENUM' ? (
                      <select value={text} onChange={e => set(e.target.value)} className={inputClass}>
                        <option value="">—</option>
                        {options.map(o => (
                          <option key={o.code} value={o.code}>
                            {label(o.labels, o.code)}
                          </option>
                        ))}
                      </select>
                    ) : t === 'ARRAY' && f.spec.rules?.items?.rules?.fields ? (
                      <ListEditor fields={f.spec.rules.items.rules.fields} text={text} onChange={set} />
                    ) : t === 'ARRAY' || t === 'OBJECT' || t === 'TEXT' ? (
                      <textarea
                        value={text}
                        onChange={e => set(e.target.value)}
                        rows={t === 'TEXT' ? 3 : 4}
                        className={`${inputClass} ${t === 'TEXT' ? '' : 'font-mono text-xs'}`}
                      />
                    ) : (
                      <input
                        value={text}
                        type={t === 'DATE' ? 'date' : t === 'URL' ? 'url' : 'text'}
                        inputMode={t === 'INTEGER' || t === 'DECIMAL' ? 'decimal' : undefined}
                        onChange={e => set(e.target.value)}
                        className={inputClass}
                      />
                    )}
                  </div>
                  {hint(f) && <span className="mt-0.5 block text-xs text-slate-400">{hint(f)}</span>}
                  {issue && <span className="mt-0.5 block text-xs text-rose-700 dark:text-rose-300">{issue.message}</span>}
                </Wrap>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
