'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Badge, Card, dangerBtn, inputCls, Notice, primaryBtn, secondaryBtn } from '@/components/ui/kit'
import type { CalculationInputs, CalculationView, CompositionLine, CompositionView, EmissionFactor, InputsView, RevisionView } from '@/lib/ospi/types'
import {
  addOwnFactor,
  calculate,
  discardRevision,
  publishCalculation,
  publishRevision,
  saveComposition,
  saveInputs,
  startRevision,
  withdrawCalculation,
} from '@/app/(app)/products/[id]/footprintActions'

const num = (v: string) => (v.trim() === '' ? null : Number(v.replace(',', '.')))
type Msg = { ok: boolean; text: string } | null

/**
 * Material composition per product revision (OSPI ADR-R029) and the CO₂e calculation on top of it
 * (ADR-R031): factors per material, own processes, transport, calculate, publish.
 */
export function FootprintPanel({
  productId,
  revisions,
  current,
  draft,
  inputs,
  calculations,
  factors,
}: {
  productId: string
  revisions: RevisionView[] | null
  current: CompositionView | null
  draft: CompositionView | null
  inputs: InputsView | null
  calculations: CalculationView[] | null
  factors: EmissionFactor[]
}) {
  if (revisions === null) {
    return <Notice tone="warn">Samenstelling en CO₂ konden niet geladen worden. Probeer later opnieuw.</Notice>
  }
  return (
    <div className="space-y-4">
      <HowItWorks />
      <VersionsCard revisions={revisions} />
      <CompositionCard productId={productId} current={current} draft={draft} hasRevision={revisions.some(r => r.status === 'PUBLISHED')} />
      <InputsCard productId={productId} current={current} inputs={inputs} factors={factors} />
      <CalculationsCard productId={productId} calculations={calculations} canCalculate={current !== null} />
    </div>
  )
}

function HowItWorks() {
  const steps: [string, string][] = [
    ['Versie', 'Elke wijziging aan de samenstelling wordt een nieuwe productversie. Exemplaren en batches die je daarna aanmaakt, hangen automatisch aan die nieuwe versie; oudere exemplaren houden hun versie, met hun eigen documenten en certificaten.'],
    ['Samenstelling', 'Per stuk product: welke materialen en onderdelen erin zitten, met hoeveelheid. Onderdelen van andere producenten kies je via hun OSPI-code.'],
    ['Emissiefactoren', 'Per materiaal kies je hoeveel kg CO₂e één eenheid veroorzaakt (bv. 1,9 kg CO₂e per kg staal). Onderdelen met een gepubliceerde CO₂-waarde van hun producent tellen automatisch mee.'],
    ['Berekenen en publiceren', 'OSPI rekent: hoeveelheid × factor per regel, plus processen en transport, opgeteld. Publiceer het resultaat om het te delen met afnemers en op de paspoortpagina. Een label toont wat meetelt: wieg tot poort (tot de fabriek) of wieg tot graf (hele levensloop).'],
  ]
  return (
    <div className="surface p-4">
      <p className="text-sm font-semibold">Zo werkt het</p>
      <ol className="mt-3 grid gap-3 md:grid-cols-4">
        {steps.map(([t, d], i) => (
          <li key={t} className="rounded-xl2 border border-slate-200/70 p-3 dark:border-slate-800/70">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-xs text-white">{i + 1}</span>
              {t}
            </p>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{d}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}

function VersionsCard({ revisions }: { revisions: RevisionView[] }) {
  const sorted = [...revisions].sort((a, b) => b.number - a.number)
  return (
    <Card title="Stap 1 · Productversies" subtitle="De huidige versie geldt voor nieuwe exemplaren. Documenten, media en certificaten kan je per versie laten gelden (tabs Media en Documenten)." >
      {sorted.length === 0 ? (
        <p className="text-sm text-slate-500">Nog geen versies. Start hieronder met een samenstelling: dat wordt versie 1.</p>
      ) : (
        <ul className="divide-y divide-slate-200/70 text-sm dark:divide-slate-800/70">
          {sorted.map(r => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span>
                <span className="font-semibold">Versie {r.number}</span>
                {r.label ? <span className="text-slate-500"> · {r.label}</span> : null}
              </span>
              <span className="flex items-center gap-2">
                {r.current && <Badge tone="good">Huidig</Badge>}
                <Badge tone={r.status === 'PUBLISHED' ? undefined : 'warn'}>{r.status === 'PUBLISHED' ? 'Gepubliceerd' : 'Concept'}</Badge>
                <span className="text-xs text-slate-500">{r.publishedAt ? new Date(r.publishedAt).toLocaleDateString('nl-BE') : ''}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

const BOUNDARY: Record<string, [string, string]> = {
  CRADLE_TO_GRAVE: ['Wieg tot graf', 'Alle levensfasen zijn meegeteld of bewust uitgesloten.'],
  CRADLE_TO_GATE: ['Wieg tot poort', 'Grondstoffen tot de fabriekspoort; gebruik en einde levensduur niet.'],
  PARTIAL: ['Gedeeltelijk', 'Niet alle fasen tot de fabriekspoort zijn ingevuld: toon dit niet als volledige voetafdruk.'],
}
const STAGE: Record<string, string> = {
  RAW_MATERIALS: 'Grondstoffen',
  INBOUND_TRANSPORT: 'Transport naar fabriek',
  MANUFACTURING: 'Productie',
  ASSEMBLY: 'Assemblage',
  PACKAGING: 'Verpakking',
  STORAGE: 'Opslag',
  OUTBOUND_TRANSPORT: 'Transport naar klant',
  DISTRIBUTION: 'Distributie',
  USE: 'Gebruik',
  MAINTENANCE: 'Onderhoud',
  END_OF_LIFE: 'Einde levensduur',
}

const BASES: [string, string][] = [
  ['MASS', 'Gewicht'],
  ['VOLUME', 'Volume'],
  ['COUNT', 'Aantal'],
  ['ENERGY', 'Energie'],
  ['CUSTOM', 'Eigen verdeling'],
]
const REMAINDERS: [string, string][] = [
  ['PROCESS_LOSS', 'Procesverlies'],
  ['WASTE', 'Afval'],
  ['MOISTURE', 'Vocht'],
  ['UNALLOCATED', 'Niet toegewezen'],
]
const lineName = (l: CompositionLine) => l.materialName ?? l.componentCode ?? REMAINDERS.find(r => r[0] === l.remainderType)?.[1] ?? '—'

function CompositionTable({ c }: { c: CompositionView }) {
  return (
    <div className="mt-2 overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-xs text-slate-500">
          <tr>
            <th className="py-1 pr-2">Onderdeel</th>
            <th className="py-1 pr-2">Hoeveelheid</th>
            <th className="py-1 pr-2">Aandeel</th>
            <th className="py-1">Leverancier</th>
          </tr>
        </thead>
        <tbody>
          {c.lines.map((l, i) => (
            <tr key={l.id ?? i} className="border-t border-slate-200/70 dark:border-slate-800/70">
              <td className="py-1.5 pr-2">
                {lineName(l)} {l.kind === 'PRODUCT' && <Badge>OSPI-product</Badge>}
              </td>
              <td className="py-1.5 pr-2">{l.quantity != null ? `${l.quantity} ${l.unit ?? ''}` : '—'}</td>
              <td className="py-1.5 pr-2">{l.percentage != null ? `${l.percentage}% (${BASES.find(b => b[0] === l.basis)?.[1] ?? l.basis})` : '—'}</td>
              <td className="py-1.5 text-slate-500">{l.supplierName ?? ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function CompositionCard({ productId, current, draft, hasRevision }: { productId: string; current: CompositionView | null; draft: CompositionView | null; hasRevision: boolean }) {
  const router = useRouter()
  const [lines, setLines] = React.useState<CompositionLine[]>(draft?.lines ?? [])
  const [view, setView] = React.useState<CompositionView | null>(draft)
  const [msg, setMsg] = React.useState<Msg>(null)
  const [pending, start] = React.useTransition()
  React.useEffect(() => {
    setLines(draft?.lines ?? [])
    setView(draft)
  }, [draft])
  const upd = (i: number, v: Partial<CompositionLine>) => setLines(p => p.map((x, j) => (j === i ? { ...x, ...v } : x)))
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, okText: string) =>
    start(async () => {
      const r = await fn()
      setMsg(r.ok ? { ok: true, text: okText } : { ok: false, text: r.error ?? 'Mislukt.' })
      if (r.ok) router.refresh()
    })
  const save = () =>
    start(async () => {
      if (!view) return
      const body = lines.map(l => ({
        kind: l.kind,
        componentCode: l.kind === 'PRODUCT' ? l.componentCode || null : null,
        materialName: l.kind === 'MATERIAL' ? l.materialName || null : null,
        supplierName: l.kind === 'REMAINDER' ? null : l.supplierName || null,
        remainderType: l.kind === 'REMAINDER' ? l.remainderType || 'UNALLOCATED' : null,
        quantity: l.kind === 'REMAINDER' ? null : l.quantity ?? null,
        unit: l.kind === 'REMAINDER' ? null : l.unit || null,
        percentage: l.percentage ?? null,
        basis: l.percentage != null ? l.basis || 'MASS' : null,
      }))
      const r = await saveComposition(productId, view.revisionId, body)
      if (r.ok) {
        setView(r.data)
        setLines(r.data.lines)
        setMsg({ ok: true, text: r.data.publishable ? 'Bewaard. Klaar om te publiceren.' : 'Bewaard. Los de fouten hieronder op voor je publiceert.' })
        router.refresh()
      } else setMsg({ ok: false, text: r.error })
    })

  return (
    <Card title="Stap 2 · Samenstelling" subtitle="Per stuk product: materialen, onderdelen (andere OSPI-producten) en rest (verlies, vocht). Percentages op één basis tellen op tot 100%. Wijzigen maakt een nieuwe versie.">
      {msg && <Notice tone={msg.ok ? 'success' : 'error'}>{msg.text}</Notice>}
      {current ? (
        <div className="mt-1">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Huidige versie {current.revisionNumber}</p>
          {current.lines.length === 0 ? <p className="text-sm text-slate-500">Geen samenstelling in deze versie.</p> : <CompositionTable c={current} />}
        </div>
      ) : (
        <p className="text-sm text-slate-500">{hasRevision ? 'De huidige versie heeft geen samenstelling.' : 'Nog geen gepubliceerde versie.'}</p>
      )}

      {!view ? (
        <button type="button" className={`${primaryBtn} mt-4`} disabled={pending} onClick={() => run(() => startRevision(productId, null), 'Conceptversie aangemaakt.')}>
          {current ? 'Samenstelling wijzigen (nieuwe versie)' : 'Samenstelling invullen'}
        </button>
      ) : (
        <div className="mt-4 rounded-xl2 border border-brand-600/40 p-3">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Concept: wordt versie {view.revisionNumber}</p>
          <div className="mt-2 space-y-2">
            {lines.map((l, i) => (
              <div key={i} className="grid gap-2 rounded-xl2 border border-slate-200/70 p-2 sm:grid-cols-[8.5rem_1fr_5rem_4.5rem_5rem_7rem_auto] dark:border-slate-800/70">
                <select className={inputCls} value={l.kind} onChange={e => upd(i, { kind: e.target.value })}>
                  <option value="MATERIAL">Materiaal</option>
                  <option value="PRODUCT">OSPI-product</option>
                  <option value="REMAINDER">Rest</option>
                </select>
                {l.kind === 'PRODUCT' ? (
                  <input className={inputCls} value={l.componentCode ?? ''} placeholder="OSPI-code van het onderdeel" onChange={e => upd(i, { componentCode: e.target.value })} />
                ) : l.kind === 'REMAINDER' ? (
                  <select className={inputCls} value={l.remainderType ?? 'UNALLOCATED'} onChange={e => upd(i, { remainderType: e.target.value })}>
                    {REMAINDERS.map(([k, n]) => (
                      <option key={k} value={k}>
                        {n}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input className={inputCls} value={l.materialName ?? ''} placeholder="Bv. Gerecycleerd staal" onChange={e => upd(i, { materialName: e.target.value })} />
                )}
                <input className={inputCls} inputMode="decimal" disabled={l.kind === 'REMAINDER'} value={l.quantity ?? ''} placeholder="Hoev." onChange={e => upd(i, { quantity: num(e.target.value) })} />
                <input className={inputCls} disabled={l.kind === 'REMAINDER'} value={l.unit ?? ''} placeholder="kg" onChange={e => upd(i, { unit: e.target.value })} />
                <input className={inputCls} inputMode="decimal" value={l.percentage ?? ''} placeholder="%" onChange={e => upd(i, { percentage: num(e.target.value) })} />
                <select className={inputCls} value={l.basis ?? 'MASS'} onChange={e => upd(i, { basis: e.target.value })}>
                  {BASES.map(([k, n]) => (
                    <option key={k} value={k}>
                      {n}
                    </option>
                  ))}
                </select>
                <button type="button" className={dangerBtn} onClick={() => setLines(p => p.filter((_, j) => j !== i))}>
                  Weg
                </button>
                {l.kind !== 'REMAINDER' && (
                  <input className={`${inputCls} sm:col-span-7`} value={l.supplierName ?? ''} placeholder="Leverancier (optioneel, nooit publiek)" onChange={e => upd(i, { supplierName: e.target.value })} />
                )}
              </div>
            ))}
            <button type="button" className={secondaryBtn} onClick={() => setLines(p => [...p, { kind: 'MATERIAL', unit: 'kg', basis: 'MASS' }])}>
              + Regel
            </button>
          </div>
          {view.totals.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {view.totals.map(t => (
                <Badge key={t.basis} tone={Math.abs(t.percentage - 100) < 0.01 ? 'good' : 'warn'}>
                  {BASES.find(b => b[0] === t.basis)?.[1] ?? t.basis}: {Math.round(t.percentage * 100) / 100}%
                </Badge>
              ))}
            </div>
          )}
          {view.issues.length > 0 && (
            <ul className="mt-2 space-y-1 text-xs">
              {view.issues.map((x, i) => (
                <li key={i} className={x.severity === 'ERROR' ? 'text-red-600' : 'text-amber-600'}>
                  {x.position != null ? `Regel ${x.position}: ` : ''}
                  {x.message}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={primaryBtn} disabled={pending} onClick={save}>
              {pending ? 'Bewaren…' : 'Bewaren'}
            </button>
            <button
              type="button"
              className={secondaryBtn}
              disabled={pending || !view.publishable}
              title={view.publishable ? undefined : 'Eerst bewaren en de fouten oplossen'}
              onClick={() => run(() => publishRevision(productId, view.revisionId), `Revisie ${view.revisionNumber} gepubliceerd.`)}
            >
              Revisie publiceren
            </button>
            <button type="button" className={dangerBtn} disabled={pending} onClick={() => run(() => discardRevision(productId, view.revisionId), 'Concept verwijderd.')}>
              Concept verwijderen
            </button>
          </div>
        </div>
      )}
    </Card>
  )
}

const ACTIVITIES: [string, string][] = [
  ['MATERIAL', 'Materiaal (per kg, …)'],
  ['ENERGY', 'Energie (per kWh, …)'],
  ['PROCESS', 'Proces'],
  ['TRANSPORT', 'Transport (per tkm)'],
  ['WASTE', 'Afval'],
]
const MODES = ['ROAD', 'RAIL', 'SEA', 'INLAND_WATERWAY', 'AIR']
const modeLabel: Record<string, string> = { ROAD: 'Weg', RAIL: 'Spoor', SEA: 'Zee', INLAND_WATERWAY: 'Binnenvaart', AIR: 'Lucht' }

function FactorSelect({ factors, activity, value, onChange }: { factors: EmissionFactor[]; activity?: string[]; value: string; onChange: (id: string) => void }) {
  const list = factors.filter(f => !activity || activity.includes(f.activity))
  return (
    <select className={inputCls} value={value} onChange={e => onChange(e.target.value)}>
      <option value="">Kies een emissiefactor…</option>
      {list.map(f => (
        <option key={f.id} value={f.id}>
          {f.name} · {f.value} kgCO₂e/{f.unit} · {f.scope === 'COMPANY' ? 'eigen' : f.sourceName}
        </option>
      ))}
    </select>
  )
}

function InputsCard({ productId, current, inputs, factors }: { productId: string; current: CompositionView | null; inputs: InputsView | null; factors: EmissionFactor[] }) {
  const router = useRouter()
  const empty: CalculationInputs = { methodology: null, materials: [], processes: [], transport: [] }
  const [v, setV] = React.useState<CalculationInputs>(inputs?.inputs ?? empty)
  const [own, setOwn] = React.useState({ activity: 'MATERIAL', name: '', unit: 'kg', value: '', geography: '' })
  const [msg, setMsg] = React.useState<Msg>(null)
  const [pending, start] = React.useTransition()
  const materials = [...new Set((current?.lines ?? []).filter(l => l.kind === 'MATERIAL' && l.materialName).map(l => l.materialName as string))]
  const factorFor = (m: string) => v.materials.find(x => x.material.toLowerCase() === m.toLowerCase())?.factorId ?? ''
  const setMaterial = (m: string, factorId: string) =>
    setV(x => ({ ...x, materials: [...x.materials.filter(a => a.material.toLowerCase() !== m.toLowerCase()), ...(factorId ? [{ material: m, factorId }] : [])] }))
  const save = () =>
    start(async () => {
      const r = await saveInputs(productId, {
        ...v,
        methodology: v.methodology || null,
        processes: v.processes.filter(p => p.name.trim() && p.factorId),
        transport: v.transport.filter(t => t.name.trim() && t.factorId),
      })
      setMsg(r.ok ? { ok: true, text: 'Aannames bewaard.' } : { ok: false, text: r.error })
      if (r.ok) router.refresh()
    })
  const addOwn = () =>
    start(async () => {
      const value = num(own.value)
      if (value == null || !own.name.trim()) return setMsg({ ok: false, text: 'Geef een naam en een waarde.' })
      const r = await addOwnFactor(productId, { activity: own.activity, name: own.name.trim(), unit: own.unit.trim() || 'kg', value, geography: own.geography.trim() || null })
      setMsg(r.ok ? { ok: true, text: `Eigen factor "${own.name}" toegevoegd.` } : { ok: false, text: r.error })
      if (r.ok) {
        setOwn(o => ({ ...o, name: '', value: '' }))
        router.refresh()
      }
    })
  return (
    <Card title="Stap 3 · Emissiefactoren" subtitle="Welke factor (kg CO₂e per eenheid) bij elk materiaal hoort, plus eigen processen en transport. Onderdelen met een gepubliceerde CO₂-waarde van hun producent tellen automatisch mee.">
      {msg && <Notice tone={msg.ok ? 'success' : 'error'}>{msg.text}</Notice>}
      <label className="mt-2 block space-y-1">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Methode</span>
        <input className={inputCls} value={v.methodology ?? ''} onChange={e => setV(x => ({ ...x, methodology: e.target.value }))} placeholder="Bv. Cradle-to-gate, cut-off allocatie" />
      </label>

      <p className="mt-4 text-xs font-semibold text-slate-600 dark:text-slate-300">Materialen</p>
      {materials.length === 0 ? (
        <p className="text-sm text-slate-500">Publiceer eerst een samenstelling met materialen.</p>
      ) : (
        <div className="mt-1 space-y-2">
          {materials.map(m => (
            <div key={m} className="grid items-center gap-2 sm:grid-cols-[12rem_1fr]">
              <span className="text-sm font-semibold">{m}</span>
              <FactorSelect factors={factors} activity={['MATERIAL']} value={factorFor(m)} onChange={id => setMaterial(m, id)} />
            </div>
          ))}
        </div>
      )}

      <p className="mt-4 text-xs font-semibold text-slate-600 dark:text-slate-300">Processen (per eenheid product)</p>
      <div className="mt-1 space-y-2">
        {v.processes.map((p, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-[1fr_5rem_4.5rem_1.5fr_auto]">
            <input className={inputCls} value={p.name} placeholder="Bv. Elektriciteit assemblage" onChange={e => setV(x => ({ ...x, processes: x.processes.map((y, j) => (j === i ? { ...y, name: e.target.value } : y)) }))} />
            <input className={inputCls} inputMode="decimal" value={p.quantity ?? ''} onChange={e => setV(x => ({ ...x, processes: x.processes.map((y, j) => (j === i ? { ...y, quantity: num(e.target.value) ?? 0 } : y)) }))} />
            <input className={inputCls} value={p.unit} placeholder="kWh" onChange={e => setV(x => ({ ...x, processes: x.processes.map((y, j) => (j === i ? { ...y, unit: e.target.value } : y)) }))} />
            <FactorSelect factors={factors} activity={['ENERGY', 'PROCESS', 'MATERIAL', 'WASTE']} value={p.factorId} onChange={id => setV(x => ({ ...x, processes: x.processes.map((y, j) => (j === i ? { ...y, factorId: id } : y)) }))} />
            <button type="button" className={dangerBtn} onClick={() => setV(x => ({ ...x, processes: x.processes.filter((_, j) => j !== i) }))}>
              Weg
            </button>
          </div>
        ))}
        <button type="button" className={secondaryBtn} onClick={() => setV(x => ({ ...x, processes: [...x.processes, { name: '', quantity: 1, unit: 'kWh', factorId: '' }] }))}>
          + Proces
        </button>
      </div>

      <p className="mt-4 text-xs font-semibold text-slate-600 dark:text-slate-300">Transport</p>
      <div className="mt-1 space-y-2">
        {v.transport.map((t, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-[1fr_7rem_5rem_5rem_1.5fr_auto]">
            <input className={inputCls} value={t.name} placeholder="Bv. Staal naar fabriek" onChange={e => setV(x => ({ ...x, transport: x.transport.map((y, j) => (j === i ? { ...y, name: e.target.value } : y)) }))} />
            <select className={inputCls} value={t.mode ?? 'ROAD'} onChange={e => setV(x => ({ ...x, transport: x.transport.map((y, j) => (j === i ? { ...y, mode: e.target.value } : y)) }))}>
              {MODES.map(m => (
                <option key={m} value={m}>
                  {modeLabel[m]}
                </option>
              ))}
            </select>
            <input className={inputCls} inputMode="decimal" value={t.distanceKm ?? ''} placeholder="km" onChange={e => setV(x => ({ ...x, transport: x.transport.map((y, j) => (j === i ? { ...y, distanceKm: num(e.target.value) ?? 0 } : y)) }))} />
            <input className={inputCls} inputMode="decimal" value={t.massKg ?? ''} placeholder="kg" onChange={e => setV(x => ({ ...x, transport: x.transport.map((y, j) => (j === i ? { ...y, massKg: num(e.target.value) ?? 0 } : y)) }))} />
            <FactorSelect factors={factors} activity={['TRANSPORT']} value={t.factorId} onChange={id => setV(x => ({ ...x, transport: x.transport.map((y, j) => (j === i ? { ...y, factorId: id } : y)) }))} />
            <button type="button" className={dangerBtn} onClick={() => setV(x => ({ ...x, transport: x.transport.filter((_, j) => j !== i) }))}>
              Weg
            </button>
          </div>
        ))}
        <button type="button" className={secondaryBtn} onClick={() => setV(x => ({ ...x, transport: [...x.transport, { name: '', mode: 'ROAD', distanceKm: 0, massKg: 0, factorId: '' }] }))}>
          + Transport
        </button>
      </div>
      <button type="button" className={`${primaryBtn} mt-4`} disabled={pending} onClick={save}>
        {pending ? 'Bewaren…' : 'Aannames bewaren'}
      </button>

      <div className="mt-5 rounded-xl2 bg-slate-50/80 p-3 dark:bg-slate-900/40">
        <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Eigen emissiefactor toevoegen</p>
        <p className="text-[11px] text-slate-500">Bv. uit een EPD van je leverancier. Waarde in kg CO₂e per eenheid.</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-[11rem_1fr_4.5rem_6rem_5rem_auto]">
          <select className={inputCls} value={own.activity} onChange={e => setOwn(o => ({ ...o, activity: e.target.value, unit: e.target.value === 'TRANSPORT' ? 'tkm' : e.target.value === 'ENERGY' ? 'kWh' : 'kg' }))}>
            {ACTIVITIES.map(([k, n]) => (
              <option key={k} value={k}>
                {n}
              </option>
            ))}
          </select>
          <input className={inputCls} value={own.name} placeholder="Naam, bv. Aluminium (leverancier X)" onChange={e => setOwn(o => ({ ...o, name: e.target.value }))} />
          <input className={inputCls} value={own.unit} placeholder="kg" onChange={e => setOwn(o => ({ ...o, unit: e.target.value }))} />
          <input className={inputCls} inputMode="decimal" value={own.value} placeholder="kgCO₂e" onChange={e => setOwn(o => ({ ...o, value: e.target.value }))} />
          <input className={inputCls} value={own.geography} placeholder="Land" maxLength={20} onChange={e => setOwn(o => ({ ...o, geography: e.target.value }))} />
          <button type="button" className={secondaryBtn} disabled={pending} onClick={addOwn}>
            Toevoegen
          </button>
        </div>
      </div>
    </Card>
  )
}

const statusLabel: Record<string, string> = { CALCULATED: 'Berekend', PUBLISHED: 'Gepubliceerd', SUPERSEDED: 'Vervangen', WITHDRAWN: 'Ingetrokken' }

function CalculationsCard({ productId, calculations, canCalculate }: { productId: string; calculations: CalculationView[] | null; canCalculate: boolean }) {
  const router = useRouter()
  const [msg, setMsg] = React.useState<Msg>(null)
  const [pending, start] = React.useTransition()
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, okText: string) =>
    start(async () => {
      const r = await fn()
      setMsg(r.ok ? { ok: true, text: okText } : { ok: false, text: r.error ?? 'Mislukt.' })
      if (r.ok) router.refresh()
    })
  const declared = (calculations ?? []).filter(c => c.kind === 'DECLARED')
  return (
    <Card title="Stap 4 · Berekenen en publiceren" subtitle="Berekening op de huidige versie: per regel hoeveelheid × factor, opgeteld. Publiceer het resultaat om het te delen met afnemers en (als je dat aanzet) op de paspoortpagina te tonen.">
      {msg && <Notice tone={msg.ok ? 'success' : 'error'}>{msg.text}</Notice>}
      <button type="button" className={primaryBtn} disabled={pending || !canCalculate} onClick={() => run(() => calculate(productId), 'Berekend.')}>
        {pending ? 'Bezig…' : 'Nu berekenen'}
      </button>
      {calculations === null ? (
        <p className="mt-3 text-sm text-slate-500">Berekeningen konden niet geladen worden.</p>
      ) : declared.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">Nog geen berekeningen.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {declared.slice(0, 10).map((c, idx) => (
            <li key={c.id} className="rounded-xl2 border border-slate-200/70 p-3 dark:border-slate-800/70">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-lg font-bold">
                    {Math.round(c.result * 100) / 100} {c.unit}
                  </p>
                  <p className="text-xs text-slate-500">
                    per {c.functionalUnit} · versie {c.revisionNumber} · {new Date(c.calculatedAt).toLocaleString('nl-BE')}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={c.status === 'PUBLISHED' ? 'good' : c.status === 'CALCULATED' ? 'brand' : undefined}>{statusLabel[c.status] ?? c.status}</Badge>
                  <Badge tone={c.completeness >= 0.999 ? 'good' : 'warn'}>{Math.round(c.completeness * 100)}% volledig</Badge>
                  {c.boundary && BOUNDARY[c.boundary] && (
                    <span title={BOUNDARY[c.boundary][1]}>
                      <Badge tone={c.boundary === 'PARTIAL' ? 'warn' : 'good'}>{BOUNDARY[c.boundary][0]}</Badge>
                    </span>
                  )}
                  {c.status === 'CALCULATED' && (
                    <button type="button" className={secondaryBtn} disabled={pending} onClick={() => run(() => publishCalculation(productId, c.id), 'Gepubliceerd.')}>
                      Publiceren
                    </button>
                  )}
                  {c.status === 'PUBLISHED' && (
                    <button type="button" className={dangerBtn} disabled={pending} onClick={() => run(() => withdrawCalculation(productId, c.id, 'Ingetrokken in ProductDB'), 'Ingetrokken.')}>
                      Intrekken
                    </button>
                  )}
                </div>
              </div>
              {c.stages && c.stages.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1 text-[11px]" aria-label="Levensfasen">
                  {c.stages.map(st => (
                    <span
                      key={st.stage}
                      title={st.status === 'EXCLUDED' ? `Uitgesloten${st.reason ? `: ${st.reason}` : ''}` : st.status === 'UNKNOWN' ? 'Nog niets ingevuld' : `${Math.round(st.result * 1000) / 1000} kg CO₂e`}
                      className={
                        st.status === 'INCLUDED'
                          ? 'rounded-full bg-brand-100 px-2 py-0.5 text-brand-800 dark:bg-slate-900/60 dark:text-brand-200'
                          : st.status === 'EXCLUDED'
                            ? 'rounded-full bg-slate-100 px-2 py-0.5 text-slate-500 line-through dark:bg-slate-900/60'
                            : 'rounded-full border border-dashed border-slate-300 px-2 py-0.5 text-slate-400'
                      }
                    >
                      {STAGE[st.stage] ?? st.stage}
                    </span>
                  ))}
                </div>
              )}
              {c.missing.length > 0 && (
                <p className="mt-2 text-xs text-amber-600">Ontbreekt: {c.missing.map(m => m.name).join(', ')}</p>
              )}
              <details className="mt-2 text-xs" open={idx === 0}>
                <summary className="cursor-pointer text-slate-500">Hoe komt dit getal tot stand? ({c.lines.length} regels)</summary>
                <table className="mt-2 w-full">
                  <thead className="text-left text-slate-500">
                    <tr>
                      <th className="py-1 pr-2 font-normal">Regel</th>
                      <th className="py-1 pr-2 font-normal">Hoeveelheid</th>
                      <th className="py-1 pr-2 font-normal">× factor</th>
                      <th className="py-1 pr-2 text-right font-normal">= kg CO₂e</th>
                      <th className="w-24 py-1 font-normal"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {c.lines.map((l, i) => {
                      const share = l.contribution != null && c.result > 0 ? Math.max(0, Math.min(100, (l.contribution / c.result) * 100)) : 0
                      const factor = l.contribution != null && l.quantity ? l.contribution / l.quantity : null
                      return (
                        <tr key={i} className="border-t border-slate-200/70 dark:border-slate-800/70">
                          <td className="py-1 pr-2">{l.name}</td>
                          <td className="py-1 pr-2">{l.quantity != null ? `${l.quantity} ${l.unit ?? ''}` : '—'}</td>
                          <td className="py-1 pr-2 font-mono">{factor != null ? Math.round(factor * 1000) / 1000 : '—'}</td>
                          <td className={l.contribution != null ? 'py-1 pr-2 text-right font-mono' : 'py-1 pr-2 text-right text-amber-600'}>
                            {l.contribution != null ? Math.round(l.contribution * 1000) / 1000 : 'ontbreekt: nog geen gepubliceerde CO₂-waarde of factor'}
                          </td>
                          <td className="py-1">
                            <div className="h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800/80">
                              <div className="h-1.5 rounded-full bg-brand-600" style={{ width: `${share}%` }} />
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                    <tr className="border-t border-slate-300 font-semibold dark:border-slate-700">
                      <td className="py-1 pr-2" colSpan={3}>Totaal per {c.functionalUnit}</td>
                      <td className="py-1 pr-2 text-right font-mono">{Math.round(c.result * 1000) / 1000}</td>
                      <td></td>
                    </tr>
                  </tbody>
                </table>
              </details>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
