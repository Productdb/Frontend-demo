'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { wireOf, type EditableAttribute } from '@/lib/ospi/attributeForm'
import { loadEnumOptions, saveAttributes, type Problem } from '@/app/(app)/products/[id]/actions'

const levels: Record<string, string> = { REQUIRED: 'Verplicht', RECOMMENDED: 'Aanbevolen', OPTIONAL: 'Optioneel' }

const inputClass =
  'w-full rounded-xl2 border border-slate-200/70 bg-white/80 px-2.5 py-1.5 text-sm outline-none focus:border-brand-300 focus:bg-white dark:border-slate-800/70 dark:bg-slate-900/30'

type Extra = { key: string; value: string; inherited: boolean }

/**
 * The attributes the product's OSPI category asks for, read-only or as a form. Saves only the
 * changed values (PUT /products/{id}/attributes); OSPI checks every value and reports all
 * problems at once, which show next to the attribute.
 */
export function AttributeEditor({
  productId,
  version,
  category,
  categoryLabel,
  rows,
  extra,
  startEditing = false,
}: {
  productId: string
  version: number
  /** The product's OSPI category code. */
  category: string
  categoryLabel: string
  rows: EditableAttribute[]
  extra: Extra[]
  startEditing?: boolean
}) {
  const router = useRouter()
  const [editing, setEditing] = React.useState(startEditing && rows.length > 0)
  const [onlyEmpty, setOnlyEmpty] = React.useState(false)
  const [values, setValues] = React.useState<Record<string, string>>({})
  const [options, setOptions] = React.useState<Record<string, { code: string; name: string }[]>>({})
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [problems, setProblems] = React.useState<Problem[]>([])
  const [saved, setSaved] = React.useState(false)
  const [open, setOpen] = React.useState<Record<string, boolean>>({})

  // Allowed values of ENUM attributes are fetched once, when the form opens.
  React.useEffect(() => {
    if (!editing) return
    const missing = rows.filter(r => r.dataType === 'ENUM' && !r.options?.length && !options[r.code]).map(r => r.code)
    if (missing.length === 0) return
    let live = true
    loadEnumOptions(missing).then(o => live && setOptions(prev => ({ ...prev, ...o })))
    return () => {
      live = false
    }
  }, [editing, rows, options])

  const valueOf = (r: EditableAttribute) => values[r.code] ?? r.input
  const changed = rows.filter(r => values[r.code] !== undefined && values[r.code] !== r.input)
  const shown = onlyEmpty ? rows.filter(r => r.input === '') : rows
  const empty = rows.filter(r => r.input === '').length

  const save = async () => {
    if (changed.length === 0) {
      setEditing(false)
      return
    }
    setSaving(true)
    setError(null)
    setProblems([])
    const res = await saveAttributes(productId, version, Object.fromEntries(changed.map(r => [r.code, wireOf(r, values[r.code])])))
    setSaving(false)
    if (!res.ok) {
      setError(res.error)
      setProblems(res.problems)
      return
    }
    setValues({})
    setEditing(false)
    setSaved(true)
    router.refresh()
  }

  const cancel = () => {
    setValues({})
    setError(null)
    setProblems([])
    setEditing(false)
  }

  const problemFor = (code: string) => problems.find(p => p.path === code || p.path.startsWith(`${code}.`) || p.path.startsWith(`${code}[`))

  const field = (r: EditableAttribute) => {
    const v = valueOf(r)
    const set = (s: string) => {
      setSaved(false)
      setValues(prev => ({ ...prev, [r.code]: s }))
    }
    if (r.dataType === 'BOOLEAN') {
      return (
        <select value={v} onChange={e => set(e.target.value)} className={inputClass}>
          <option value="">—</option>
          <option value="true">Ja</option>
          <option value="false">Nee</option>
        </select>
      )
    }
    if (r.dataType === 'ENUM') {
      const opts = r.options?.length ? r.options : options[r.code]
      if (opts?.length) {
        return (
          <select value={v} onChange={e => set(e.target.value)} className={inputClass}>
            <option value="">—</option>
            {opts.map(o => (
              <option key={o.code} value={o.code}>
                {o.name}
              </option>
            ))}
          </select>
        )
      }
    }
    const numeric = ['INTEGER', 'DECIMAL', 'MEASUREMENT'].includes(r.dataType)
    const type = r.dataType === 'DATE' ? 'date' : r.dataType === 'URL' ? 'url' : r.dataType === 'EMAIL' ? 'email' : 'text'
    return (
      <div className="flex items-center gap-2">
        <input
          value={v}
          type={type}
          inputMode={numeric ? 'decimal' : undefined}
          onChange={e => set(e.target.value)}
          className={inputClass}
        />
        {r.unit && <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">{r.unit}</span>}
      </div>
    )
  }

  const display = (r: EditableAttribute) => {
    if (r.input === '') return <span className="text-slate-400">—</span>
    const name = r.dataType === 'ENUM' ? r.options?.find(o => o.code === r.input)?.name ?? r.input : r.dataType === 'BOOLEAN' ? (r.input === 'true' ? 'Ja' : 'Nee') : r.input
    return (
      <>
        {name}
        {r.unit && r.dataType === 'MEASUREMENT' ? ` ${r.unit}` : ''}
        {r.inherited && <span className="ml-1 text-xs text-slate-500">(overgeërfd)</span>}
      </>
    )
  }

  const renderRow = (r: EditableAttribute) => {
              const problem = problemFor(r.code)
              return (
                <tr
                  key={r.code}
                  className="grid grid-cols-[1fr_auto] gap-x-3 border-t border-slate-200/70 bg-white/70 px-4 py-3 align-top hover:bg-slate-50/80 dark:border-slate-800/70 dark:bg-slate-950/10 dark:hover:bg-slate-900/40 md:table-row md:p-0"
                >
                  <td className="text-xs font-semibold text-slate-500 md:table-cell md:px-4 md:py-3 md:text-sm md:text-inherit">
                    {levels[r.requirement] ?? r.requirement}
                    {r.fromCategory && r.fromCategory !== category && (
                      <span className="block text-xs font-normal text-slate-500">via {r.fromCategory}</span>
                    )}
                  </td>
                  <td className="col-span-2 row-start-2 pt-1 font-semibold md:table-cell md:px-4 md:py-3 md:font-normal">
                    {r.name}
                    <span className="block text-xs text-slate-400">{r.code}</span>
                  </td>
                  <td className="col-span-2 row-start-3 pt-2 md:table-cell md:min-w-[220px] md:px-4 md:py-3">
                    {editing ? field(r) : display(r)}
                    {problem && <span className="mt-1 block text-xs text-rose-700 dark:text-rose-300">{problem.message}</span>}
                  </td>
                  <td className="col-start-2 row-start-1 md:table-cell md:px-4 md:py-3">
                    {r.requirement === 'REQUIRED' ? (
                      <span className="rounded-xl2 bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
                        Yes
                      </span>
                    ) : (
                      <span className="hidden text-slate-500 dark:text-slate-400 md:inline">No</span>
                    )}
                  </td>
                </tr>
              )
  }

  // Rows per section (theme), in the sections' order; attributes without a section come last.
  const groups = React.useMemo(() => {
    const by = new Map<string, { key: string; name: string; order: number; rows: EditableAttribute[] }>()
    for (const r of shown) {
      const key = r.section ?? '_none'
      let g = by.get(key)
      if (!g) {
        g = { key, name: r.sectionName ?? (r.section ? r.section : 'Overige kenmerken'), order: r.section ? r.sectionOrder ?? 100 : 1e9, rows: [] }
        by.set(key, g)
      }
      g.rows.push(r)
    }
    return [...by.values()]
      .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
      .map(g => ({
        ...g,
        // Open what needs attention or holds data; long optional sections start folded.
        defaultOpen: by.size <= 2 || g.rows.some(r => r.requirement !== 'OPTIONAL' || r.input !== ''),
      }))
  }, [shown])

  /** "Communication: no": every yes/no question of a section at once (still to be saved). */
  const setSection = (key: string, bools: EditableAttribute[], to: string) => {
    setSaved(false)
    setEditing(true)
    setOpen(o => ({ ...o, [key]: true }))
    setValues(prev => ({ ...prev, ...Object.fromEntries(bools.map(b => [b.code, to])) }))
  }

  return (
    <div className="surface overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-slate-200/70 px-4 py-3 text-sm text-slate-600 dark:border-slate-800/70 dark:text-slate-300 md:flex-row md:items-center md:justify-between">
        <p>
          {rows.length > 0
            ? `${rows.length} attributen uit OSPI-categorie ${categoryLabel}; ${empty} nog niet ingevuld.`
            : `OSPI-categorie ${categoryLabel} vraagt (nog) geen attributen.`}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {rows.length > 0 && (
            <label className="flex items-center gap-1.5 text-xs">
              <input type="checkbox" checked={onlyEmpty} onChange={e => setOnlyEmpty(e.target.checked)} />
              Alleen lege tonen
            </label>
          )}
          {rows.length > 0 && !editing && (
            <button
              onClick={() => {
                setSaved(false)
                setEditing(true)
              }}
              className="rounded-xl2 bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
            >
              Attributen invullen
            </button>
          )}
          {editing && (
            <>
              <button
                onClick={cancel}
                className="rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-1.5 text-sm font-semibold shadow-sm hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30"
              >
                Annuleren
              </button>
              <button
                onClick={save}
                disabled={saving}
                className="rounded-xl2 bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
              >
                {saving ? 'Opslaan…' : changed.length > 0 ? `${changed.length} opslaan` : 'Klaar'}
              </button>
            </>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="border-b border-rose-200/70 bg-rose-50 px-4 py-2 text-sm text-rose-800 dark:bg-rose-500/10 dark:text-rose-200">
          {error}
        </p>
      )}
      {saved && (
        <p className="border-b border-emerald-200/70 bg-emerald-50 px-4 py-2 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
          Attributen opgeslagen.
        </p>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="hidden bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900/40 dark:text-slate-400 md:table-header-group">
            <tr>
              <th className="px-4 py-3">Niveau</th>
              <th className="px-4 py-3">Attribute</th>
              <th className="px-4 py-3">Value</th>
              <th className="px-4 py-3">Required</th>
            </tr>
          </thead>
          <tbody>
            {groups.map(g => {
              const isOpen = open[g.key] ?? g.defaultOpen
              const bools = g.rows.filter(r => r.dataType === 'BOOLEAN')
              const filled = g.rows.filter(r => valueOf(r) !== '').length
              return (
                <React.Fragment key={`g-${g.key}`}>
                  <tr className="block border-t border-slate-200/70 bg-slate-50/90 dark:border-slate-800/70 dark:bg-slate-900/50 md:table-row">
                    <td colSpan={4} className="block px-4 py-2 md:table-cell">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setOpen(o => ({ ...o, [g.key]: !isOpen }))}
                          className="flex items-center gap-2 text-left text-sm font-semibold text-slate-800 dark:text-slate-100"
                          aria-expanded={isOpen}
                        >
                          <span className="inline-block w-3 text-slate-400">{isOpen ? '▾' : '▸'}</span>
                          {g.name}
                          <span className="text-xs font-normal text-slate-500">
                            {filled}/{g.rows.length} ingevuld
                          </span>
                        </button>
                        {bools.length > 1 && (
                          <span className="flex items-center gap-2 text-xs">
                            <span className="text-slate-500">{bools.length} ja/nee-vragen:</span>
                            <button
                              type="button"
                              onClick={() => setSection(g.key, bools, 'false')}
                              className="rounded-lg border border-slate-200/70 bg-white px-2 py-1 font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                              title={`Zet alle ja/nee-vragen in ${g.name} op Nee`}
                            >
                              Alles Nee
                            </button>
                            <button
                              type="button"
                              onClick={() => setSection(g.key, bools, '')}
                              className="rounded-lg px-2 py-1 font-semibold text-slate-500 hover:bg-white dark:hover:bg-slate-900"
                            >
                              Wissen
                            </button>
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                  {isOpen && g.rows.map(renderRow)}
                </React.Fragment>
              )
            })}
            {!onlyEmpty &&
              extra.map(x => (
                <tr key={`x-${x.key}`} className="border-t border-slate-200/70 bg-white/70 dark:border-slate-800/70 dark:bg-slate-950/10">
                  <td className="px-4 py-3 font-semibold">Overig</td>
                  <td className="px-4 py-3">{x.key}</td>
                  <td className="px-4 py-3">
                    {x.value}
                    {x.inherited && <span className="ml-1 text-xs text-slate-500">(overgeërfd)</span>}
                  </td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400">No</td>
                </tr>
              ))}
            {shown.length === 0 && (onlyEmpty || extra.length === 0) && (
              <tr className="border-t border-slate-200/70 dark:border-slate-800/70">
                <td colSpan={4} className="px-4 py-6 text-center text-slate-500 dark:text-slate-400">
                  {onlyEmpty ? 'Alle attributen zijn ingevuld.' : 'Geen attributen.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
