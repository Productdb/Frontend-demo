'use client'

import { useRouter } from 'next/navigation'
import * as React from 'react'
import { saveDraft, type DraftIssue } from '@/app/(app)/compliance/actions'
import { Badge, inputCls, Notice, primaryBtn, secondaryBtn } from '@/components/ui/kit'
import { label } from '@/lib/ospi/format'
import type { PassportIssue, ProfileSection, TypeSpec, UnitView } from '@/lib/ospi/types'

type Json = unknown
type Data = Record<string, Record<string, Json>>

const LANGS = ['nl', 'en'] as const


/* ---------- form value <-> OSPI value ---------- */

// Form values: strings for inputs, {nl,en} for localized text, {value,unit} for measurements,
// arrays of objects for lists. `fromForm` gives the OSPI value, or undefined when left empty.
function toForm(spec: TypeSpec, v: Json, units: UnitView[] = []): Json {
  const r = spec.rules ?? {}
  switch (spec.dataType) {
    case 'ARRAY':
      return Array.isArray(v) ? v.map(item => toForm(r.items ?? { dataType: 'STRING' }, item, units)) : []
    case 'OBJECT': {
      const o = (v ?? {}) as Record<string, Json>
      return Object.fromEntries((r.fields ?? []).map(f => [f.key, toForm(f.spec, o[f.key], units)]))
    }
    case 'MEASUREMENT': {
      const m = (v ?? {}) as { value?: number; unit?: string }
      return { value: m.value == null ? '' : String(m.value), unit: m.unit ?? r.unit ?? units.find(u => u.dimension === r.dimension)?.code ?? '' }
    }
    case 'BOOLEAN':
      return v === true ? 'true' : v === false ? 'false' : ''
    case 'TEXT':
    case 'STRING':
      if (r.localizable) {
        const o = (v ?? {}) as Record<string, string>
        return Object.fromEntries(LANGS.map(l => [l, o[l] ?? '']))
      }
      return v == null ? '' : String(v)
    default:
      return v == null ? '' : String(v)
  }
}

function fromForm(spec: TypeSpec, f: Json): Json | undefined {
  const r = spec.rules ?? {}
  switch (spec.dataType) {
    case 'ARRAY': {
      const items = ((f as Json[]) ?? []).map(x => fromForm(r.items ?? { dataType: 'STRING' }, x)).filter(x => x !== undefined)
      return items.length ? items : undefined
    }
    case 'OBJECT': {
      const o = f as Record<string, Json>
      const out = Object.fromEntries(
        (r.fields ?? []).map(x => [x.key, fromForm(x.spec, o?.[x.key])] as const).filter(([, v]) => v !== undefined)
      )
      return Object.keys(out).length ? out : undefined
    }
    case 'MEASUREMENT': {
      const m = f as { value: string; unit: string }
      if (!m || m.value.trim() === '') return undefined
      return { value: Number(m.value.replace(',', '.')), unit: m.unit }
    }
    case 'BOOLEAN':
      return f === 'true' ? true : f === 'false' ? false : undefined
    case 'INTEGER':
    case 'DECIMAL': {
      const s = String(f ?? '').trim().replace(',', '.')
      return s === '' ? undefined : Number(s)
    }
    case 'TEXT':
    case 'STRING':
      if (r.localizable) {
        const o = Object.fromEntries(Object.entries((f ?? {}) as Record<string, string>).filter(([, s]) => s.trim() !== ''))
        return Object.keys(o).length ? o : undefined
      }
      return String(f ?? '').trim() === '' ? undefined : String(f).trim()
    default:
      return String(f ?? '').trim() === '' ? undefined : String(f).trim()
  }
}

const same = (a: Json, b: Json) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)

/* ---------- inputs ---------- */

const OPTION_LABELS: Record<string, string> = {
  MANUAL: 'Handleiding',
  DATASHEET: 'Datasheet',
  SAFETY_DATA_SHEET: 'Veiligheidsinformatieblad',
  DECLARATION_OF_CONFORMITY: 'Conformiteitsverklaring',
  INSTALLATION_GUIDE: 'Installatiegids',
  WARRANTY: 'Garantie',
  OTHER: 'Andere',
  DECLARED: 'Verklaard',
  CERTIFIED: 'Gecertificeerd',
  NOT_APPLICABLE: 'Niet van toepassing',
}

const SUB_LABELS: Record<string, string> = {
  step: 'Stap',
  country: 'Land',
  company: 'Bedrijf',
  material: 'Materiaal',
  share_percent: 'Aandeel %',
  recycled_percent: 'Gerecycleerd %',
  renewable: 'Hernieuwbaar',
  origin_country: 'Land van herkomst',
  name: 'Naam',
  cas_number: 'CAS-nummer',
  concentration_percent: 'Concentratie %',
  location: 'Plaats in product',
  type: 'Soort',
  issuer: 'Uitgever',
  number: 'Nummer',
  issued_on: 'Uitgegeven op',
  valid_until: 'Geldig tot',
  url: 'Link',
  title: 'Titel',
  language: 'Taal',
  regulation: 'Regelgeving',
  status: 'Status',
  note: 'Opmerking',
}

function Input({ spec, value, onChange, units, id }: { spec: TypeSpec; value: Json; onChange: (v: Json) => void; units: UnitView[]; id?: string }) {
  const r = spec.rules ?? {}
  switch (spec.dataType) {
    case 'BOOLEAN':
      return (
        <select id={id} className={inputCls} value={value as string} onChange={e => onChange(e.target.value)}>
          <option value="">—</option>
          <option value="true">Ja</option>
          <option value="false">Nee</option>
        </select>
      )
    case 'ENUM':
      return (
        <select id={id} className={inputCls} value={value as string} onChange={e => onChange(e.target.value)}>
          <option value="">—</option>
          {(r.options ?? []).map(o => (
            <option key={o.code} value={o.code}>
              {label(o.labels, OPTION_LABELS[o.code] ?? o.code)}
            </option>
          ))}
        </select>
      )
    case 'INTEGER':
    case 'DECIMAL':
      return (
        <input
          id={id}
          className={inputCls}
          inputMode="decimal"
          value={value as string}
          onChange={e => onChange(e.target.value)}
          placeholder={r.min != null || r.max != null ? `${r.min ?? ''}–${r.max ?? ''}` : undefined}
        />
      )
    case 'DATE':
      return <input id={id} type="date" className={inputCls} value={value as string} onChange={e => onChange(e.target.value)} />
    case 'MEASUREMENT': {
      const m = value as { value: string; unit: string }
      const opts = units.filter(u => u.dimension === r.dimension)
      return (
        <div className="flex gap-2">
          <input id={id} className={inputCls} inputMode="decimal" value={m.value} onChange={e => onChange({ ...m, value: e.target.value })} />
          <select className={`${inputCls} w-28`} value={m.unit} onChange={e => onChange({ ...m, unit: e.target.value })}>
            {!m.unit && <option value="">eenheid</option>}
            {(opts.length ? opts.map(u => u.code) : [m.unit].filter(Boolean)).map(u => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>
      )
    }
    case 'TEXT':
    case 'STRING':
      if (r.localizable) {
        const o = value as Record<string, string>
        return (
          <div className="space-y-2">
            {LANGS.map(l => (
              <div key={l} className="flex items-start gap-2">
                <span className="mt-2 w-6 text-xs font-semibold uppercase text-slate-500">{l}</span>
                <textarea className={inputCls} rows={2} value={o[l]} onChange={e => onChange({ ...o, [l]: e.target.value })} />
              </div>
            ))}
          </div>
        )
      }
      if (spec.dataType === 'TEXT') return <textarea id={id} className={inputCls} rows={3} value={value as string} onChange={e => onChange(e.target.value)} />
      return (
        <input
          id={id}
          className={inputCls}
          value={value as string}
          maxLength={r.maxLength}
          placeholder={r.pattern === '[A-Z]{2}' ? 'BE' : undefined}
          onChange={e => onChange(r.pattern === '[A-Z]{2}' ? e.target.value.toUpperCase() : e.target.value)}
        />
      )
    default:
      return (
        <input
          id={id}
          type={spec.dataType === 'URL' ? 'url' : spec.dataType === 'EMAIL' ? 'email' : 'text'}
          className={inputCls}
          value={value as string}
          placeholder={spec.dataType === 'URL' ? 'https://' : undefined}
          onChange={e => onChange(e.target.value)}
        />
      )
  }
}

function ListInput({ spec, value, onChange, units }: { spec: TypeSpec; value: Json[]; onChange: (v: Json[]) => void; units: UnitView[] }) {
  const item = spec.rules?.items ?? { dataType: 'STRING' as const }
  const fields = item.dataType === 'OBJECT' ? item.rules?.fields ?? [] : null
  const add = () => onChange([...value, toForm(item, undefined, units)])
  return (
    <div className="space-y-2">
      {value.map((row, i) => (
        <div key={i} className="rounded-xl2 border border-slate-200/70 p-3 dark:border-slate-800/70">
          {fields ? (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {fields.map(f => (
                <label key={f.key} className="block text-xs text-slate-600 dark:text-slate-300">
                  {SUB_LABELS[f.key] ?? f.key}
                  {f.required && <span className="text-rose-600"> *</span>}
                  <div className="mt-1">
                    <Input
                      spec={f.spec}
                      units={units}
                      value={(row as Record<string, Json>)[f.key]}
                      onChange={v => onChange(value.map((x, j) => (j === i ? { ...(x as object), [f.key]: v } : x)))}
                    />
                  </div>
                </label>
              ))}
            </div>
          ) : (
            <Input spec={item} units={units} value={row} onChange={v => onChange(value.map((x, j) => (j === i ? v : x)))} />
          )}
          <button type="button" className="mt-2 text-xs text-rose-700 hover:underline dark:text-rose-300" onClick={() => onChange(value.filter((_, j) => j !== i))}>
            Rij verwijderen
          </button>
        </div>
      ))}
      <button type="button" className={secondaryBtn} onClick={add}>
        + Rij toevoegen
      </button>
    </div>
  )
}

/* ---------- editor ---------- */

export function PassportEditor({
  productId,
  sections,
  data,
  issues,
  units,
  canEdit,
}: {
  productId: string
  sections: ProfileSection[]
  data: Data
  issues: PassportIssue[]
  units: UnitView[]
  canEdit: boolean
}) {
  const router = useRouter()
  const initial = React.useMemo(
    () => Object.fromEntries(sections.map(s => [s.key, Object.fromEntries(s.fields.map(f => [f.key, toForm(f.spec, data[s.key]?.[f.key], units)]))])),
    [sections, data, units]
  )
  const [form, setForm] = React.useState(initial)
  const [pending, start] = React.useTransition()
  const [result, setResult] = React.useState<{ ok: boolean; text: string; issues?: DraftIssue[] } | null>(null)
  React.useEffect(() => setForm(initial), [initial])

  const changes = React.useMemo(() => {
    const out: Data = {}
    for (const s of sections)
      for (const f of s.fields) {
        const next = fromForm(f.spec, form[s.key][f.key])
        const prev = data[s.key]?.[f.key]
        if (!same(next, prev)) (out[s.key] ??= {})[f.key] = next === undefined ? null : next
      }
    return out
  }, [form, sections, data])
  const changed = Object.values(changes).reduce((n, s) => n + Object.keys(s).length, 0)

  const problems = [...issues, ...(result?.issues ?? [])]
  const issuesFor = (path: string) => problems.filter(i => i.path === path || i.path.startsWith(path + '.') || i.path.startsWith(path + '['))

  const save = () =>
    start(async () => {
      const r = await saveDraft(productId, changes)
      setResult(r.ok ? { ok: true, text: 'Concept bewaard.' } : { ok: false, text: r.error, issues: r.issues })
      if (r.ok) router.refresh()
    })

  return (
    <form
      onSubmit={e => {
        e.preventDefault()
        save()
      }}
      className="space-y-6"
    >
      <fieldset disabled={!canEdit || pending} className="space-y-6">
        {sections.map(s => (
          <section key={s.key} className="surface p-4">
            <h3 className="text-sm font-semibold">{label(s.label, s.key)}</h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {s.fields.map(f => {
                const path = `${s.key}.${f.key}`
                const wide = f.spec.dataType === 'ARRAY' || f.spec.rules?.localizable
                const own = issuesFor(path)
                return (
                  <div key={f.key} className={wide ? 'md:col-span-2' : ''}>
                    <label htmlFor={path} className="flex flex-wrap items-center gap-2 text-sm font-medium">
                      {label(f.label, f.key)}
                      {f.required && <span className="text-rose-600">*</span>}
                      {f.audience === 'RESTRICTED' && <Badge>Niet publiek</Badge>}
                      {changes[s.key]?.[f.key] !== undefined && <Badge tone="brand">Gewijzigd</Badge>}
                    </label>
                    {f.description && <p className="text-xs text-slate-500">{label(f.description)}</p>}
                    <div className="mt-1">
                      {f.spec.dataType === 'ARRAY' ? (
                        <ListInput spec={f.spec} units={units} value={form[s.key][f.key] as Json[]} onChange={v => setForm(p => ({ ...p, [s.key]: { ...p[s.key], [f.key]: v } }))} />
                      ) : (
                        <Input id={path} spec={f.spec} units={units} value={form[s.key][f.key]} onChange={v => setForm(p => ({ ...p, [s.key]: { ...p[s.key], [f.key]: v } }))} />
                      )}
                    </div>
                    {own.map((i, n) => (
                      <p key={n} className={`mt-1 text-xs ${'severity' in i && i.severity === 'WARNING' ? 'text-amber-700 dark:text-amber-300' : 'text-rose-700 dark:text-rose-300'}`}>
                        {i.path !== path && <code className="mr-1">{i.path.slice(path.length + 1)}</code>}
                        {i.message}
                      </p>
                    ))}
                  </div>
                )
              })}
            </div>
          </section>
        ))}
      </fieldset>

      {canEdit && (
        <div className="sticky bottom-4 flex flex-wrap items-center gap-3 rounded-xl2 border border-slate-200/70 bg-white/90 p-3 shadow-sm backdrop-blur dark:border-slate-800/70 dark:bg-slate-900/80">
          <button type="submit" className={primaryBtn} disabled={pending || changed === 0}>
            {pending ? 'Bewaren…' : changed ? `Concept bewaren (${changed} veld${changed === 1 ? '' : 'en'})` : 'Geen wijzigingen'}
          </button>
          {changed > 0 && (
            <button type="button" className={secondaryBtn} onClick={() => setForm(initial)} disabled={pending}>
              Wijzigingen ongedaan maken
            </button>
          )}
          {result && <Notice tone={result.ok ? 'success' : 'error'}>{result.text}</Notice>}
        </div>
      )}
    </form>
  )
}
