'use client'

import * as React from 'react'

type ItemField = { key: string; spec: { dataType: string; rules?: Record<string, any> }; required?: boolean; label?: Record<string, string> }

const inputClass =
  'w-full rounded-xl2 border border-slate-200/70 bg-white/80 px-2.5 py-1.5 text-sm outline-none focus:border-brand-300 focus:bg-white dark:border-slate-800/70 dark:bg-slate-900/30'

/** Readable column names for the generic DPP profile's list fields. */
const names: Record<string, string> = {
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
  location: 'Locatie',
  type: 'Type',
  issuer: 'Uitgever',
  number: 'Nummer',
  issued_on: 'Uitgereikt op',
  valid_until: 'Geldig tot',
  url: 'Link',
  title: 'Titel',
  language: 'Taal',
  regulation: 'Regelgeving',
  status: 'Status',
  note: 'Opmerking',
}

const optionNames: Record<string, string> = {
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

function labelOf(f: ItemField) {
  return (f.label && (f.label.nl || f.label.en)) || names[f.key] || f.key
}

type Row = Record<string, unknown>

function parse(text: string): Row[] | null {
  if (text.trim() === '') return []
  try {
    const v = JSON.parse(text)
    return Array.isArray(v) && v.every(x => x && typeof x === 'object' && !Array.isArray(x)) ? (v as Row[]) : null
  } catch {
    return null
  }
}

/**
 * A DPP list field (e.g. materials, certificates) as rows with one input per item field, or as
 * JSON for people who paste data. Both edit the same JSON text the passport form saves.
 */
export function ListEditor({ fields, text, onChange }: { fields: ItemField[]; text: string; onChange: (t: string) => void }) {
  const rows = parse(text)
  const [json, setJson] = React.useState(rows === null)
  const asJson = json || rows === null

  const write = (next: Row[]) => {
    const clean = next.map(r => Object.fromEntries(Object.entries(r).filter(([, v]) => v !== '' && v !== undefined && v !== null)))
    onChange(clean.length ? JSON.stringify(clean, null, 2) : '')
  }

  const setCell = (i: number, f: ItemField, raw: string) => {
    const list = [...(rows ?? [])]
    let v: unknown = raw
    const t = f.spec.dataType
    if (raw === '') v = undefined
    else if (t === 'DECIMAL' || t === 'INTEGER') {
      const n = Number(raw.replace(',', '.'))
      v = Number.isFinite(n) ? n : raw
    } else if (t === 'BOOLEAN') v = raw === 'true'
    else if (f.spec.rules?.pattern === '[A-Z]{2}') v = raw.toUpperCase()
    list[i] = { ...list[i], [f.key]: v }
    write(list)
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-end gap-1 text-xs">
        <button
          type="button"
          disabled={rows === null}
          onClick={() => setJson(false)}
          className={`rounded-lg px-2 py-1 font-semibold ${!asJson ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300'} disabled:opacity-50`}
          title={rows === null ? 'Herstel eerst de JSON.' : undefined}
        >
          Lijst
        </button>
        <button
          type="button"
          onClick={() => setJson(true)}
          className={`rounded-lg px-2 py-1 font-semibold ${asJson ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300'}`}
        >
          JSON
        </button>
      </div>

      {asJson ? (
        <>
          <textarea value={text} onChange={e => onChange(e.target.value)} rows={5} className={`${inputClass} font-mono text-xs`} />
          {rows === null && text.trim() !== '' && <p className="text-xs text-amber-700">Geen geldige lijst in JSON: verwacht [{'{'} … {'}'}, …].</p>}
        </>
      ) : (
        <div className="space-y-2">
          {(rows ?? []).map((r, i) => (
            <div key={i} className="rounded-xl2 border border-slate-200/70 bg-white/60 p-3 dark:border-slate-800/70 dark:bg-slate-900/20">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {fields.map(f => {
                  const v = r[f.key]
                  const val = v === undefined || v === null ? '' : String(v)
                  const opts = (f.spec.rules?.options ?? []) as { code: string }[]
                  const t = f.spec.dataType
                  return (
                    <label key={f.key} className="block">
                      <span className="text-[11px] font-semibold text-slate-500">
                        {labelOf(f)}
                        {f.required && <span className="ml-0.5 text-amber-700">*</span>}
                      </span>
                      {t === 'BOOLEAN' ? (
                        <select value={val} onChange={e => setCell(i, f, e.target.value)} className={inputClass}>
                          <option value="">—</option>
                          <option value="true">Ja</option>
                          <option value="false">Nee</option>
                        </select>
                      ) : t === 'ENUM' ? (
                        <select value={val} onChange={e => setCell(i, f, e.target.value)} className={inputClass}>
                          <option value="">—</option>
                          {opts.map(o => (
                            <option key={o.code} value={o.code}>
                              {optionNames[o.code] ?? o.code}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          value={val}
                          type={t === 'DATE' ? 'date' : t === 'URL' ? 'url' : 'text'}
                          inputMode={t === 'DECIMAL' || t === 'INTEGER' ? 'decimal' : undefined}
                          maxLength={f.spec.rules?.maxLength}
                          placeholder={f.spec.rules?.pattern === '[A-Z]{2}' ? 'BE' : undefined}
                          onChange={e => setCell(i, f, e.target.value)}
                          className={inputClass}
                        />
                      )}
                    </label>
                  )
                })}
              </div>
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => write((rows ?? []).filter((_, j) => j !== i))}
                  className="text-xs font-semibold text-rose-700 hover:underline dark:text-rose-300"
                >
                  Rij verwijderen
                </button>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => onChange(JSON.stringify([...(rows ?? []), {}], null, 2))}
            className="rounded-xl2 border border-dashed border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-600 hover:bg-white dark:border-slate-700 dark:text-slate-300"
          >
            + Rij toevoegen
          </button>
        </div>
      )}
    </div>
  )
}
