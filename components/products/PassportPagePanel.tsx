'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Badge, Card, dangerBtn, inputCls, Notice, primaryBtn, secondaryBtn } from '@/components/ui/kit'
import type { DocumentView, FoodInfo, ItemMaintenanceView, ItemOwnerView, MaintenanceTask, Nutrition, PageDetails, PageLink, RelationshipView, SerialView } from '@/lib/ospi/types'
import {
  addLink,
  addMaintenance,
  addOwner,
  completeMaintenance,
  loadItem,
  removeLink,
  removeMaintenance,
  removeOwner,
  saveImageOrder,
  savePageDetails,
  type ItemRecords,
} from '@/app/(app)/products/[id]/pageActions'

type Attr = { code: string; name: string }

function Field({ label, hint, children, className }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block space-y-1 ${className ?? ''}`}>
      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-slate-500">{hint}</span>}
    </label>
  )
}

const num = (v: string) => (v.trim() === '' ? null : Number(v.replace(',', '.')))

/**
 * Everything the public passport page shows beyond the passport itself (OSPI ADR-R360): main image,
 * subtitle and series, warranty, highlighted specifications, sustainability, maintenance plan,
 * spare parts and optional products, and per item the owner and maintenance. Never prices.
 */
export function PassportPagePanel({
  productId,
  productCode,
  publicUrl,
  details,
  documents,
  relationships,
  attributes,
  serials,
}: {
  productId: string
  productCode: string
  publicUrl: string | null
  details: PageDetails | null
  documents: DocumentView[]
  relationships: RelationshipView[] | null
  attributes: Attr[]
  serials: SerialView[]
}) {
  if (details === null) {
    return <Notice tone="warn">De OSPI-API kent de paspoortpagina nog niet (ADR-R360). Probeer later opnieuw.</Notice>
  }
  return (
    <div className="space-y-4">
      <div className="surface flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
        <p className="text-slate-600 dark:text-slate-300">
          Wat je hier invult verschijnt op de publieke paspoortpagina achter de QR-code, in jouw huisstijl. Prijzen komen nooit op die pagina.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link href="/settings/branding" className={secondaryBtn}>
            Huisstijl instellen
          </Link>
          {publicUrl ? (
            <a href={publicUrl} target="_blank" rel="noreferrer" className={primaryBtn}>
              Publieke pagina bekijken
            </a>
          ) : (
            <Badge tone="warn">Nog geen gepubliceerd paspoort</Badge>
          )}
        </div>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <ImagesCard productId={productId} documents={documents} />
        <DetailsCard productId={productId} details={details} attributes={attributes} />
      </div>
      <LinksCard productId={productId} relationships={relationships} />
      <ItemsCard productCode={productCode} serials={serials} />
    </div>
  )
}

function ImagesCard({ productId, documents }: { productId: string; documents: DocumentView[] }) {
  const router = useRouter()
  const initial = documents
    .filter(d => d.kind === 'IMAGE' && !d.removedAt)
    .sort((a, b) => (a.sortOrder ?? Infinity) - (b.sortOrder ?? Infinity) || a.createdAt.localeCompare(b.createdAt))
  const [order, setOrder] = React.useState(initial.map(d => d.id))
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null)
  const [pending, start] = React.useTransition()
  const byId = new Map(initial.map(d => [d.id, d]))
  const move = (i: number, to: number) =>
    setOrder(o => {
      const n = [...o]
      const [x] = n.splice(i, 1)
      n.splice(to, 0, x)
      return n
    })
  const save = () =>
    start(async () => {
      const r = await saveImageOrder(productId, order)
      setMsg(r.ok ? { ok: true, text: 'Volgorde bewaard.' } : { ok: false, text: r.error })
      if (r.ok) router.refresh()
    })
  const firstPublic = order.find(id => byId.get(id)?.audience === 'PUBLIC')
  return (
    <Card title="Afbeeldingen op de pagina" subtitle="De eerste publieke afbeelding is de hoofdafbeelding. Afbeeldingen toevoegen doe je in het tabblad Media.">
      {msg && <Notice tone={msg.ok ? 'success' : 'error'}>{msg.text}</Notice>}
      {order.length === 0 ? (
        <p className="text-sm text-slate-500">Nog geen afbeeldingen.</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {order.map((id, i) => {
            const d = byId.get(id)!
            return (
              <li key={id} className="flex items-center gap-3 rounded-xl2 border border-slate-200/70 p-2 dark:border-slate-800/70">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/documents/${id}/content`} alt={d.title} className="h-14 w-14 rounded-lg border border-slate-200/70 bg-white object-contain" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{d.title}</p>
                  <div className="mt-1 flex gap-1">
                    {id === firstPublic && <Badge tone="brand">Hoofdafbeelding</Badge>}
                    {d.audience !== 'PUBLIC' && <Badge tone="warn">Afgeschermd: niet op de pagina</Badge>}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button type="button" className={secondaryBtn} disabled={i === 0} onClick={() => move(i, 0)} title="Naar voren">
                    Eerst
                  </button>
                  <button type="button" className={secondaryBtn} disabled={i === 0} onClick={() => move(i, i - 1)} aria-label="Omhoog">
                    ↑
                  </button>
                  <button type="button" className={secondaryBtn} disabled={i === order.length - 1} onClick={() => move(i, i + 1)} aria-label="Omlaag">
                    ↓
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
      {order.length > 1 && (
        <button type="button" className={`${primaryBtn} mt-3`} disabled={pending} onClick={save}>
          {pending ? 'Bewaren…' : 'Volgorde bewaren'}
        </button>
      )}
    </Card>
  )
}

function DetailsCard({ productId, details, attributes }: { productId: string; details: PageDetails; attributes: Attr[] }) {
  const router = useRouter()
  const [d, setD] = React.useState(details)
  const [plan, setPlan] = React.useState<MaintenanceTask[]>(details.maintenancePlan)
  const [features, setFeatures] = React.useState((details.sustainabilityFeatures ?? []).join('\n'))
  const [care, setCare] = React.useState((details.careInstructions ?? []).join('\n'))
  const [links, setLinks] = React.useState<PageLink[]>(details.links ?? [])
  const [food, setFood] = React.useState<FoodInfo | null>(details.food ?? null)
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null)
  const [pending, start] = React.useTransition()
  const set = <K extends keyof PageDetails>(k: K, v: PageDetails[K]) => setD(x => ({ ...x, [k]: v }))
  const toggleHighlight = (code: string) =>
    set('highlightAttributes', d.highlightAttributes.includes(code) ? d.highlightAttributes.filter(c => c !== code) : [...d.highlightAttributes, code].slice(0, 4))
  const save = () =>
    start(async () => {
      const r = await savePageDetails(productId, {
        subtitle: d.subtitle || null,
        series: d.series || null,
        warrantyMonths: d.warrantyMonths ?? null,
        expectedLifeYears: d.expectedLifeYears ?? null,
        highlightAttributes: d.highlightAttributes,
        showSpecifications: d.showSpecifications,
        recyclabilityPercent: d.recyclabilityPercent ?? null,
        recycledContentPercent: d.recycledContentPercent ?? null,
        repairabilityScore: d.repairabilityScore ?? null,
        showCarbonFootprint: d.showCarbonFootprint,
        endOfLife: d.endOfLife || null,
        maintenancePlan: plan.filter(t => t.title.trim() !== ''),
        sustainabilityFeatures: lines(features),
        careInstructions: lines(care),
        showComposition: d.showComposition ?? false,
        links: links.filter(l => l.title.trim() !== '' || l.url.trim() !== ''),
        food,
      })
      setMsg(r.ok ? { ok: true, text: 'Bewaard. De publieke pagina toont het binnen een minuut.' } : { ok: false, text: r.error })
      if (r.ok) router.refresh()
    })
  return (
    <Card title="Pagina-inhoud" subtitle="Ondertitel, garantie, kernspecificaties, duurzaamheid en onderhoudsplan.">
      {msg && <Notice tone={msg.ok ? 'success' : 'error'}>{msg.text}</Notice>}
      <div className="mt-2 grid gap-3 md:grid-cols-2">
        <Field label="Ondertitel" className="md:col-span-2">
          <input className={inputCls} value={d.subtitle ?? ''} maxLength={300} onChange={e => set('subtitle', e.target.value)} placeholder="Bv. Frequentieregelaar 200-240V, 11 kW, IP21" />
        </Field>
        <Field label="Reeks / productfamilie">
          <input className={inputCls} value={d.series ?? ''} onChange={e => set('series', e.target.value)} placeholder="Bv. ATV600" />
        </Field>
        <Field label="Garantie (maanden)" hint="Per exemplaar: vanaf de eerste eigenaar.">
          <input className={inputCls} inputMode="numeric" value={d.warrantyMonths ?? ''} onChange={e => set('warrantyMonths', num(e.target.value))} />
        </Field>
        <Field label="Verwachte levensduur (jaar)">
          <input className={inputCls} inputMode="decimal" value={d.expectedLifeYears ?? ''} onChange={e => set('expectedLifeYears', num(e.target.value))} />
        </Field>
        <Field label="Repareerbaarheid (0-10)">
          <input className={inputCls} inputMode="decimal" value={d.repairabilityScore ?? ''} onChange={e => set('repairabilityScore', num(e.target.value))} />
        </Field>
        <Field label="Recycleerbaarheid (%)">
          <input className={inputCls} inputMode="numeric" value={d.recyclabilityPercent ?? ''} onChange={e => set('recyclabilityPercent', num(e.target.value))} />
        </Field>
        <Field label="Gerecycleerd materiaal (%)">
          <input className={inputCls} inputMode="numeric" value={d.recycledContentPercent ?? ''} onChange={e => set('recycledContentPercent', num(e.target.value))} />
        </Field>
        <Field label="Einde levensduur en recyclage" className="md:col-span-2">
          <textarea className={inputCls} rows={2} value={d.endOfLife ?? ''} onChange={e => set('endOfLife', e.target.value)} placeholder="Hoe lever je het product in, wat gebeurt ermee?" />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={d.showSpecifications} onChange={e => set('showSpecifications', e.target.checked)} />
          Alle attributen tonen als specificaties
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={d.showCarbonFootprint} onChange={e => set('showCarbonFootprint', e.target.checked)} />
          Gepubliceerde CO₂-voetafdruk tonen
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={d.showComposition ?? false} onChange={e => set('showComposition', e.target.checked)} />
          Materiaalsamenstelling tonen (tabblad Samenstelling &amp; CO₂)
        </label>
        <Field label="Duurzaamheidskenmerken" hint="Eén per regel, bv. Vrij van PFAS. Max. 20." className="md:col-span-2">
          <textarea className={inputCls} rows={3} value={features} onChange={e => setFeatures(e.target.value)} placeholder={'Vrij van PFAS\nReparatie door gebruiker mogelijk'} />
        </Field>
        <Field label="Verzorging" hint="Eén per regel, bv. wasvoorschriften. Komt bij Onderhoud. Max. 12." className="md:col-span-2">
          <textarea className={inputCls} rows={2} value={care} onChange={e => setCare(e.target.value)} placeholder={'Wassen op 30 °C\nNiet in de droogkast'} />
        </Field>
      </div>

      <div className="mt-4">
        <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Kernspecificaties (max. 4 tegels op het overzicht)</p>
        {attributes.length === 0 ? (
          <p className="mt-1 text-xs text-slate-500">Vul eerst attributen in (tabblad Attributes).</p>
        ) : (
          <div className="mt-2 flex flex-wrap gap-2">
            {attributes.map(a => {
              const on = d.highlightAttributes.includes(a.code)
              return (
                <button
                  key={a.code}
                  type="button"
                  onClick={() => toggleHighlight(a.code)}
                  disabled={!on && d.highlightAttributes.length >= 4}
                  className={`rounded-xl2 border px-2.5 py-1 text-xs font-semibold disabled:opacity-40 ${on ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200/70 bg-white/70 text-slate-700 dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-200'}`}
                >
                  {a.name}
                </button>
              )
            })}
          </div>
        )}
      </div>

      <div className="mt-4">
        <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Onderhoudsplan (aanbevolen door de fabrikant)</p>
        <div className="mt-2 space-y-2">
          {plan.map((t, i) => (
            <div key={i} className="grid gap-2 rounded-xl2 border border-slate-200/70 p-2 sm:grid-cols-[1fr_7rem_7rem_auto] dark:border-slate-800/70">
              <input className={inputCls} value={t.title} placeholder="Taak, bv. Preventief onderhoud" onChange={e => setPlan(p => p.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
              <input
                className={inputCls}
                inputMode="numeric"
                value={t.intervalMonths ?? ''}
                placeholder="Elke … mnd"
                onChange={e => setPlan(p => p.map((x, j) => (j === i ? { ...x, intervalMonths: num(e.target.value) } : x)))}
              />
              <select className={inputCls} value={t.priority ?? 'NORMAL'} onChange={e => setPlan(p => p.map((x, j) => (j === i ? { ...x, priority: e.target.value } : x)))}>
                <option value="LOW">Laag</option>
                <option value="NORMAL">Normaal</option>
                <option value="HIGH">Hoog</option>
              </select>
              <button type="button" className={dangerBtn} onClick={() => setPlan(p => p.filter((_, j) => j !== i))}>
                Weg
              </button>
              <input
                className={`${inputCls} sm:col-span-4`}
                value={t.description ?? ''}
                placeholder="Omschrijving (optioneel)"
                onChange={e => setPlan(p => p.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)))}
              />
            </div>
          ))}
          <button type="button" className={secondaryBtn} onClick={() => setPlan(p => [...p, { title: '', intervalMonths: 12, priority: 'NORMAL' }])}>
            + Taak
          </button>
        </div>
      </div>
      <LinksEditor links={links} setLinks={setLinks} />
      <FoodEditor food={food} setFood={setFood} />
      <button type="button" className={`${primaryBtn} mt-4`} disabled={pending} onClick={save}>
        {pending ? 'Bewaren…' : 'Bewaren'}
      </button>
    </Card>
  )
}

const lines = (v: string) => v.split('\n').map(x => x.trim()).filter(Boolean)

const WEB_KINDS: [string, string][] = [
  ['VIDEO', 'Video'],
  ['TRAINING', 'Training'],
  ['SOFTWARE', 'Software / firmware'],
  ['CAD', 'CAD / tekeningen'],
  ['WEBSITE', 'Website'],
  ['OTHER', 'Andere'],
]

/** Links shown with the documents: videos, training, software downloads, CAD portals (https only). */
function LinksEditor({ links, setLinks }: { links: PageLink[]; setLinks: React.Dispatch<React.SetStateAction<PageLink[]>> }) {
  const upd = (i: number, v: Partial<PageLink>) => setLinks(p => p.map((x, j) => (j === i ? { ...x, ...v } : x)))
  return (
    <div className="mt-4">
      <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Links bij de documentatie (video, training, software, CAD)</p>
      <p className="text-[11px] text-slate-500">Bestanden zelf upload je in het tabblad Documents; hier komen links naar externe plaatsen. Alleen https.</p>
      <div className="mt-2 space-y-2">
        {links.map((l, i) => (
          <div key={i} className="grid gap-2 rounded-xl2 border border-slate-200/70 p-2 sm:grid-cols-[9rem_1fr_1fr_4rem_auto] dark:border-slate-800/70">
            <select className={inputCls} value={l.kind ?? 'VIDEO'} onChange={e => upd(i, { kind: e.target.value })}>
              {WEB_KINDS.map(([k, n]) => (
                <option key={k} value={k}>
                  {n}
                </option>
              ))}
            </select>
            <input className={inputCls} value={l.title} placeholder="Titel, bv. Installatievideo" onChange={e => upd(i, { title: e.target.value })} />
            <input className={inputCls} value={l.url} placeholder="https://…" inputMode="url" onChange={e => upd(i, { url: e.target.value })} />
            <input className={inputCls} value={l.language ?? ''} placeholder="nl" maxLength={20} onChange={e => upd(i, { language: e.target.value || null })} />
            <button type="button" className={dangerBtn} onClick={() => setLinks(p => p.filter((_, j) => j !== i))}>
              Weg
            </button>
          </div>
        ))}
        <button type="button" className={secondaryBtn} onClick={() => setLinks(p => [...p, { title: '', url: '', kind: 'VIDEO' }])}>
          + Link
        </button>
      </div>
    </div>
  )
}

const ALLERGENS: [string, string][] = [
  ['GLUTEN', 'Gluten'],
  ['CRUSTACEANS', 'Schaaldieren'],
  ['EGGS', 'Eieren'],
  ['FISH', 'Vis'],
  ['PEANUTS', "Pinda's"],
  ['SOYBEANS', 'Soja'],
  ['MILK', 'Melk'],
  ['NUTS', 'Noten'],
  ['CELERY', 'Selderij'],
  ['MUSTARD', 'Mosterd'],
  ['SESAME', 'Sesamzaad'],
  ['SULPHITES', 'Sulfieten'],
  ['LUPIN', 'Lupine'],
  ['MOLLUSCS', 'Weekdieren'],
]

const NUTRIENTS: [keyof Nutrition, string, string][] = [
  ['energyKj', 'Energie', 'kJ'],
  ['energyKcal', 'Energie', 'kcal'],
  ['fat', 'Vetten', 'g'],
  ['saturatedFat', 'waarvan verzadigd', 'g'],
  ['carbohydrates', 'Koolhydraten', 'g'],
  ['sugars', 'waarvan suikers', 'g'],
  ['fibre', 'Vezels', 'g'],
  ['protein', 'Eiwitten', 'g'],
  ['salt', 'Zout', 'g'],
]

/** Food products: ingredients, the 14 EU allergens, nutrition per 100 g/ml, storage. Own "Allergenen" tab on the page. */
function FoodEditor({ food, setFood }: { food: FoodInfo | null; setFood: React.Dispatch<React.SetStateAction<FoodInfo | null>> }) {
  const on = food !== null
  const f: FoodInfo = food ?? { allergens: [], mayContain: [] }
  const upd = (v: Partial<FoodInfo>) => setFood({ ...f, ...v })
  const n: Nutrition = f.nutrition ?? {}
  const updN = (v: Partial<Nutrition>) => upd({ nutrition: { ...n, ...v } })
  const toggle = (list: 'allergens' | 'mayContain', code: string) => {
    const cur = f[list]
    const other = list === 'allergens' ? 'mayContain' : 'allergens'
    upd({ [list]: cur.includes(code) ? cur.filter(c => c !== code) : [...cur, code], [other]: f[other].filter(c => c !== code) } as Partial<FoodInfo>)
  }
  return (
    <div className="mt-4">
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" checked={on} onChange={e => setFood(e.target.checked ? f : null)} />
        Voedingsproduct (ingrediënten, allergenen, voedingswaarden)
      </label>
      {on && (
        <div className="mt-2 space-y-3 rounded-xl2 border border-slate-200/70 p-3 dark:border-slate-800/70">
          <Field label="Ingrediënten">
            <textarea className={inputCls} rows={3} value={f.ingredients ?? ''} onChange={e => upd({ ingredients: e.target.value || null })} placeholder="Suiker, cacaoboter, volle MELKpoeder, …" />
          </Field>
          {(['allergens', 'mayContain'] as const).map(list => (
            <div key={list}>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">{list === 'allergens' ? 'Bevat' : 'Kan sporen bevatten van'}</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {ALLERGENS.map(([code, name]) => {
                  const sel = f[list].includes(code)
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => toggle(list, code)}
                      className={`rounded-xl2 border px-2.5 py-1 text-xs font-semibold ${sel ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200/70 bg-white/70 text-slate-700 dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-200'}`}
                    >
                      {name}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Voedingswaarden per</p>
              <select className={`${inputCls} w-28`} value={n.basis ?? '100g'} onChange={e => updN({ basis: e.target.value })}>
                <option value="100g">100 g</option>
                <option value="100ml">100 ml</option>
              </select>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {NUTRIENTS.map(([k, label, unit]) => (
                <Field key={k} label={`${label} (${unit})`}>
                  <input className={inputCls} inputMode="decimal" value={(n[k] as number | null | undefined) ?? ''} onChange={e => updN({ [k]: num(e.target.value) } as Partial<Nutrition>)} />
                </Field>
              ))}
            </div>
          </div>
          <Field label="Bewaren en gebruik">
            <input className={inputCls} value={f.storage ?? ''} onChange={e => upd({ storage: e.target.value || null })} placeholder="Koel en droog bewaren" />
          </Field>
        </div>
      )}
    </div>
  )
}

const LINK_TYPES: { type: string; label: string; spare?: boolean }[] = [
  { type: 'HAS_SPARE_PART', label: 'Wisselstuk', spare: true },
  { type: 'HAS_ACCESSORY', label: 'Optioneel product' },
  { type: 'REQUIRES', label: 'Nodig bij dit product' },
  { type: 'REPLACED_BY', label: 'Vervangen door (opvolger)' },
  { type: 'REPLACES', label: 'Vervangt (voorganger)' },
]
const linkLabel = (t: string) => LINK_TYPES.find(x => x.type === t)?.label

function LinksCard({ productId, relationships }: { productId: string; relationships: RelationshipView[] | null }) {
  const router = useRouter()
  const [form, setForm] = React.useState({ type: 'HAS_SPARE_PART', target: '', quantity: '1', unit: '', life: '', lifeUnit: 'years', group: '', note: '', isPublic: true })
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null)
  const [pending, start] = React.useTransition()
  const shown = (relationships ?? []).filter(r => linkLabel(r.type))
  const spare = LINK_TYPES.find(x => x.type === form.type)?.spare
  const add = () =>
    start(async () => {
      const life = num(form.life)
      const r = await addLink(productId, {
        type: form.type,
        target: form.target.trim(),
        quantity: ['HAS_SPARE_PART', 'HAS_ACCESSORY', 'REQUIRES'].includes(form.type) ? num(form.quantity) : null,
        serviceLifeMonths: life == null ? null : Math.round(form.lifeUnit === 'years' ? life * 12 : life),
        partGroup: form.group.trim() || null,
        unit: form.unit.trim() || null,
        note: form.note.trim() || null,
        visibility: form.isPublic ? 'PUBLIC' : 'PRIVATE',
      })
      setMsg(r.ok ? { ok: true, text: `${r.data.other.name} toegevoegd.` } : { ok: false, text: r.error })
      if (r.ok) {
        setForm(f => ({ ...f, target: '', note: '' }))
        router.refresh()
      }
    })
  const remove = (id: string) =>
    start(async () => {
      const r = await removeLink(productId, id)
      setMsg(r.ok ? { ok: true, text: 'Verwijderd.' } : { ok: false, text: r.error })
      if (r.ok) router.refresh()
    })
  return (
    <Card title="Vervanging, wisselstukken en opties" subtitle="Producten van jezelf of van andere bedrijven, op OSPI-code. Alleen publieke koppelingen komen op de pagina.">
      {msg && <Notice tone={msg.ok ? 'success' : 'error'}>{msg.text}</Notice>}
      {relationships === null ? (
        <p className="text-sm text-slate-500">Koppelingen konden niet geladen worden.</p>
      ) : shown.length === 0 ? (
        <p className="text-sm text-slate-500">Nog geen wisselstukken of opties.</p>
      ) : (
        <ul className="mt-2 divide-y divide-slate-200/70 dark:divide-slate-800/70">
          {shown.map(r => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
              <div className="min-w-0">
                <p className="font-semibold">
                  {r.other.name} <span className="font-normal text-slate-500">· {r.other.companyName}</span>
                </p>
                <p className="font-mono text-xs text-slate-500">{r.other.ospiId}</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  <Badge tone="brand">{linkLabel(r.type)}</Badge>
                  {r.partGroup && <Badge>{r.partGroup}</Badge>}
                  {r.quantity != null && <Badge>{r.unit ? `${r.quantity} ${r.unit}` : `${r.quantity}×`}</Badge>}
                  {r.serviceLifeMonths != null && (
                    <Badge>Levensduur {r.serviceLifeMonths % 12 === 0 ? `${r.serviceLifeMonths / 12} jaar` : `${r.serviceLifeMonths} mnd`}</Badge>
                  )}
                  {r.visibility === 'PRIVATE' && <Badge tone="warn">Privé</Badge>}
                </div>
              </div>
              {r.mine && (
                <button type="button" className={dangerBtn} disabled={pending} onClick={() => remove(r.id)}>
                  Verwijderen
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 grid gap-2 rounded-xl2 bg-slate-50/80 p-3 md:grid-cols-6 dark:bg-slate-900/40">
        <Field label="Soort" className="md:col-span-2">
          <select className={inputCls} value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
            {LINK_TYPES.map(t => (
              <option key={t.type} value={t.type}>
                {t.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="OSPI-code van het andere product" className="md:col-span-4">
          <input className={inputCls} value={form.target} onChange={e => setForm(f => ({ ...f, target: e.target.value }))} placeholder="OSPI-XXXXXX-XXXXXX-00000000-0000-XXX" />
        </Field>
        {spare !== undefined || form.type === 'HAS_ACCESSORY' || form.type === 'REQUIRES' ? (
          <Field label="Aantal en eenheid">
            <div className="flex gap-2">
              <input className={inputCls} inputMode="decimal" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} />
              <input className={`${inputCls} w-16`} value={form.unit} maxLength={20} placeholder="st" onChange={e => setForm(f => ({ ...f, unit: e.target.value }))} />
            </div>
          </Field>
        ) : null}
        {spare && (
          <Field label="Levensduur" className="md:col-span-2">
            <div className="flex gap-2">
              <input className={inputCls} inputMode="numeric" value={form.life} onChange={e => setForm(f => ({ ...f, life: e.target.value }))} />
              <select className={inputCls} value={form.lifeUnit} onChange={e => setForm(f => ({ ...f, lifeUnit: e.target.value }))}>
                <option value="years">jaar</option>
                <option value="months">maanden</option>
              </select>
            </div>
          </Field>
        )}
        <Field label="Groep" hint="Bv. Koeling, Bediening" className="md:col-span-2">
          <input className={inputCls} value={form.group} onChange={e => setForm(f => ({ ...f, group: e.target.value }))} />
        </Field>
        <Field label="Notitie" className="md:col-span-3">
          <input className={inputCls} value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} />
        </Field>
        <label className="flex items-center gap-2 self-end pb-2 text-sm md:col-span-2">
          <input type="checkbox" checked={form.isPublic} onChange={e => setForm(f => ({ ...f, isPublic: e.target.checked }))} />
          Publiek (op de pagina)
        </label>
        <div className="self-end md:col-span-1">
          <button type="button" className={primaryBtn} disabled={pending || !form.target.trim()} onClick={add}>
            Toevoegen
          </button>
        </div>
      </div>
    </Card>
  )
}

const KINDS: [string, string][] = [
  ['PREVENTIVE', 'Preventief onderhoud'],
  ['INSPECTION', 'Inspectie'],
  ['CORRECTIVE', 'Correctief onderhoud'],
  ['REPAIR', 'Herstelling'],
  ['FIRMWARE', 'Firmware-update'],
  ['OTHER', 'Overig'],
]

function ItemsCard({ productCode, serials }: { productCode: string; serials: SerialView[] }) {
  const [serial, setSerial] = React.useState(serials[0]?.serialReference || serials[0]?.number || '')
  const [records, setRecords] = React.useState<ItemRecords | null>(null)
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null)
  const [pending, start] = React.useTransition()
  const [owner, setOwner] = React.useState({ ownerName: '', contactName: '', since: '', verified: false })
  const [job, setJob] = React.useState({ kind: 'PREVENTIVE', status: 'DONE' as 'DONE' | 'PLANNED', title: '', description: '', date: '', nextDueOn: '', technicianName: '', priority: 'NORMAL' })

  const load = React.useCallback(
    (s: string) =>
      start(async () => {
        if (!s.trim()) return
        const r = await loadItem(productCode, s.trim())
        if (r.ok) setRecords(r.data)
        else {
          setRecords(null)
          setMsg({ ok: false, text: r.error })
        }
      }),
    [productCode]
  )
  React.useEffect(() => {
    if (serial) load(serial)
    // Only on first show.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, okText: string) =>
    start(async () => {
      const r = await fn()
      setMsg(r.ok ? { ok: true, text: okText } : { ok: false, text: (r as { error: string }).error })
      if (r.ok) {
        const again = await loadItem(productCode, serial.trim())
        if (again.ok) setRecords(again.data)
      }
    })

  return (
    <Card
      title="Per exemplaar: eigenaar en onderhoud"
      subtitle="Zichtbaar op de pagina van dat exemplaar (QR met serienummer). Ook verbonden partners, zoals installateurs, kunnen dit invullen. Namen van eigenaar, contactpersoon en technicus zijn publiek."
    >
      {msg && <Notice tone={msg.ok ? 'success' : 'error'}>{msg.text}</Notice>}
      <div className="mt-2 flex flex-wrap gap-2">
        {serials.length > 0 ? (
          <select className={`${inputCls} max-w-xs`} value={serial} onChange={e => (setSerial(e.target.value), load(e.target.value))}>
            {serials.map(s => (
              <option key={s.id} value={s.serialReference || s.number}>
                {s.serialReference || s.number}
              </option>
            ))}
          </select>
        ) : (
          <input className={`${inputCls} max-w-xs`} value={serial} onChange={e => setSerial(e.target.value)} placeholder="Serienummer" />
        )}
        <button type="button" className={secondaryBtn} disabled={pending || !serial} onClick={() => load(serial)}>
          Openen
        </button>
      </div>
      {serials.length === 0 && <p className="mt-2 text-xs text-slate-500">Dit product heeft nog geen serienummers (tabblad Variants / Series).</p>}

      {records && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold">Eigenaars</p>
            <ul className="mt-2 space-y-2">
              {records.owners.length === 0 && <li className="text-sm text-slate-500">Nog geen eigenaar geregistreerd.</li>}
              {records.owners.map(o => (
                <li key={o.id} className="rounded-xl2 border border-slate-200/70 p-2 text-sm dark:border-slate-800/70">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        {o.ownerName} {o.verified && <Badge tone="good">Geverifieerd</Badge>}
                      </p>
                      {o.contactName && <p className="text-slate-600 dark:text-slate-300">{o.contactName}</p>}
                      <p className="text-xs text-slate-500">
                        {o.since} — {o.until ?? 'heden'} · door {o.recordedBy}
                      </p>
                    </div>
                    {o.mine && (
                      <button type="button" className={dangerBtn} disabled={pending} onClick={() => run(() => removeOwner(o.id), 'Eigenaar verwijderd.')}>
                        Weg
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-3 grid gap-2 rounded-xl2 bg-slate-50/80 p-3 sm:grid-cols-2 dark:bg-slate-900/40">
              <input className={inputCls} placeholder="Nieuwe eigenaar (bedrijf)" value={owner.ownerName} onChange={e => setOwner(o => ({ ...o, ownerName: e.target.value }))} />
              <input className={inputCls} placeholder="Contactpersoon" value={owner.contactName} onChange={e => setOwner(o => ({ ...o, contactName: e.target.value }))} />
              <Field label="Eigenaar sinds">
                <input type="date" className={inputCls} value={owner.since} onChange={e => setOwner(o => ({ ...o, since: e.target.value }))} />
              </Field>
              <label className="flex items-center gap-2 self-end pb-2 text-sm">
                <input type="checkbox" checked={owner.verified} onChange={e => setOwner(o => ({ ...o, verified: e.target.checked }))} />
                Gecontroleerd (bv. factuur gezien)
              </label>
              <button
                type="button"
                className={primaryBtn}
                disabled={pending || !owner.ownerName.trim()}
                onClick={() =>
                  run(async () => {
                    const r = await addOwner({ productCode, serial: serial.trim(), ...owner, contactName: owner.contactName || null, since: owner.since || null })
                    if (r.ok) setOwner({ ownerName: '', contactName: '', since: '', verified: false })
                    return r
                  }, 'Eigenaar geregistreerd.')
                }
              >
                Eigenaar registreren
              </button>
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold">Onderhoud</p>
            <ul className="mt-2 space-y-2">
              {records.maintenance.length === 0 && <li className="text-sm text-slate-500">Nog geen onderhoud.</li>}
              {records.maintenance.map(m => (
                <li key={m.id} className="rounded-xl2 border border-slate-200/70 p-2 text-sm dark:border-slate-800/70">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        {m.title} <Badge tone={m.status === 'DONE' ? 'good' : m.status === 'PLANNED' ? 'brand' : 'neutral'}>{m.status === 'DONE' ? 'Voltooid' : m.status === 'PLANNED' ? 'Gepland' : 'Geannuleerd'}</Badge>
                      </p>
                      <p className="text-xs text-slate-500">
                        {KINDS.find(k => k[0] === m.kind)?.[1]} · {m.performedOn ?? m.plannedOn}
                        {m.technicianName ? ` · ${m.technicianName}` : ''} · door {m.recordedBy}
                      </p>
                    </div>
                    {m.mine && (
                      <div className="flex gap-1">
                        {m.status === 'PLANNED' && (
                          <button type="button" className={secondaryBtn} disabled={pending} onClick={() => run(() => completeMaintenance(m), 'Als voltooid gemarkeerd.')}>
                            Voltooid
                          </button>
                        )}
                        <button type="button" className={dangerBtn} disabled={pending} onClick={() => run(() => removeMaintenance(m.id), 'Verwijderd.')}>
                          Weg
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-3 grid gap-2 rounded-xl2 bg-slate-50/80 p-3 sm:grid-cols-2 dark:bg-slate-900/40">
              <select className={inputCls} value={job.kind} onChange={e => setJob(j => ({ ...j, kind: e.target.value }))}>
                {KINDS.map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </select>
              <select className={inputCls} value={job.status} onChange={e => setJob(j => ({ ...j, status: e.target.value as 'DONE' | 'PLANNED' }))}>
                <option value="DONE">Uitgevoerd</option>
                <option value="PLANNED">Gepland</option>
              </select>
              <input className={`${inputCls} sm:col-span-2`} placeholder="Titel, bv. Jaarlijkse inspectie" value={job.title} onChange={e => setJob(j => ({ ...j, title: e.target.value }))} />
              <input className={`${inputCls} sm:col-span-2`} placeholder="Omschrijving" value={job.description} onChange={e => setJob(j => ({ ...j, description: e.target.value }))} />
              <Field label={job.status === 'DONE' ? 'Uitgevoerd op' : 'Gepland op'}>
                <input type="date" className={inputCls} value={job.date} onChange={e => setJob(j => ({ ...j, date: e.target.value }))} />
              </Field>
              <Field label="Volgende service">
                <input type="date" className={inputCls} value={job.nextDueOn} onChange={e => setJob(j => ({ ...j, nextDueOn: e.target.value }))} />
              </Field>
              <input className={inputCls} placeholder="Technicus" value={job.technicianName} onChange={e => setJob(j => ({ ...j, technicianName: e.target.value }))} />
              <select className={inputCls} value={job.priority} onChange={e => setJob(j => ({ ...j, priority: e.target.value }))}>
                <option value="LOW">Prioriteit laag</option>
                <option value="NORMAL">Prioriteit normaal</option>
                <option value="HIGH">Prioriteit hoog</option>
              </select>
              <button
                type="button"
                className={primaryBtn}
                disabled={pending || !job.title.trim() || !job.date}
                onClick={() =>
                  run(async () => {
                    const r = await addMaintenance(productCode, serial.trim(), {
                      kind: job.kind,
                      status: job.status,
                      title: job.title,
                      description: job.description,
                      performedOn: job.status === 'DONE' ? job.date : null,
                      plannedOn: job.status === 'PLANNED' ? job.date : null,
                      nextDueOn: job.nextDueOn,
                      technicianName: job.technicianName,
                      priority: job.priority,
                    })
                    if (r.ok) setJob(j => ({ ...j, title: '', description: '', date: '', nextDueOn: '' }))
                    return r
                  }, 'Onderhoud geregistreerd.')
                }
              >
                Onderhoud registreren
              </button>
            </div>
          </div>
        </div>
      )}
    </Card>
  )
}
