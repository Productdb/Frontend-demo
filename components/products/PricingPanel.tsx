'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { CONTINENTS, EU27, countryName } from '@/lib/countries'
import { saveBrandAndMarkets, saveRecommendedPrices, type WriteResult } from '@/app/(app)/products/[id]/actions'
import type { RecommendedPrices } from '@/lib/ospi/types'

/**
 * The producer's commercial basics on the product page: brand, the markets the product is sold
 * in (countries grouped per continent, which open to show their countries), and the recommended
 * retail price per country of those markets.
 */

const inputClass =
  'w-full rounded-xl2 border border-slate-200/70 bg-white/80 px-2.5 py-1.5 text-sm outline-none focus:border-brand-300 focus:bg-white dark:border-slate-800/70 dark:bg-slate-900/30'
const button =
  'rounded-xl2 bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60'
const ghost =
  'rounded-xl2 border border-slate-200/70 bg-white/70 px-2.5 py-1 text-xs font-semibold shadow-sm hover:bg-white disabled:opacity-60 dark:border-slate-800/70 dark:bg-slate-900/30'

function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="surface overflow-hidden">
      <div className="border-b border-slate-200/70 px-4 py-3 dark:border-slate-800/70">
        <h3 className="text-sm font-semibold">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
      </div>
      <div className="p-4">{children}</div>
    </div>
  )
}

function useSave() {
  const router = useRouter()
  const [busy, setBusy] = React.useState(false)
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null)
  const run = async (fn: () => Promise<WriteResult>, okText: string) => {
    setBusy(true)
    setMsg(null)
    const r = await fn()
    setBusy(false)
    if (r.ok) {
      setMsg({ ok: true, text: okText })
      router.refresh()
    } else setMsg({ ok: false, text: r.error })
  }
  const feedback = msg && (
    <span className={`text-xs ${msg.ok ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>{msg.text}</span>
  )
  return { busy, run, feedback }
}

/** Continent rows with a checkbox each; opening a continent shows its countries. */
function MarketPicker({ value, onChange }: { value: Set<string>; onChange: (s: Set<string>) => void }) {
  const [open, setOpen] = React.useState<Record<string, boolean>>({})
  const toggle = (codes: string[], on: boolean) => {
    const next = new Set(value)
    codes.forEach(c => (on ? next.add(c) : next.delete(c)))
    onChange(next)
  }
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={ghost} onClick={() => onChange(new Set(EU27))}>
          Alleen EU (27)
        </button>
        <button type="button" className={ghost} onClick={() => onChange(new Set(CONTINENTS.find(c => c.key === 'EU')!.countries))}>
          Heel Europa
        </button>
        <button type="button" className={ghost} onClick={() => onChange(new Set())}>
          Niet beperkt (wereldwijd)
        </button>
      </div>
      <div className="divide-y divide-slate-200/70 rounded-xl2 border border-slate-200/70 dark:divide-slate-800/70 dark:border-slate-800/70">
        {CONTINENTS.map(c => {
          const chosen = c.countries.filter(x => value.has(x)).length
          const all = chosen === c.countries.length
          const isOpen = !!open[c.key]
          return (
            <div key={c.key}>
              <div className="flex items-center gap-2 px-3 py-2">
                <input
                  type="checkbox"
                  aria-label={`Heel ${c.label}`}
                  checked={all}
                  ref={el => {
                    if (el) el.indeterminate = chosen > 0 && !all
                  }}
                  onChange={e => toggle(c.countries, e.target.checked)}
                />
                <button
                  type="button"
                  className="flex flex-1 items-center gap-1 text-left text-sm font-semibold"
                  onClick={() => setOpen(o => ({ ...o, [c.key]: !isOpen }))}
                >
                  {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                  {c.label}
                  <span className="ml-auto text-xs font-normal text-slate-500">
                    {chosen === 0 ? 'geen landen' : all ? 'alle landen' : `${chosen} van ${c.countries.length} landen`}
                  </span>
                </button>
              </div>
              {isOpen && (
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 px-9 pb-3 sm:grid-cols-3 lg:grid-cols-4">
                  {[...c.countries]
                    .sort((a, b) => countryName(a).localeCompare(countryName(b), 'nl'))
                    .map(code => (
                      <label key={code} className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={value.has(code)} onChange={e => toggle([code], e.target.checked)} />
                        <span>{countryName(code)}</span>
                        <span className="text-[11px] text-slate-400">{code}</span>
                      </label>
                    ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function BrandMarketsForm({
  productId,
  version,
  brand,
  markets,
}: {
  productId: string
  version: number
  brand: string
  markets: string[]
}) {
  const [b, setB] = React.useState(brand)
  const [m, setM] = React.useState(() => new Set(markets))
  const { busy, run, feedback } = useSave()
  return (
    <Section
      title="Merk en afzetmarkten"
      subtitle="Het merk gebruik je ook in prijsregels voor partners. De afzetmarkten bepalen voor welke landen je een adviesprijs kan ingeven."
    >
      <div className="space-y-4">
        <label className="block max-w-sm">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Merk</span>
          <input value={b} onChange={e => setB(e.target.value)} maxLength={100} className={`mt-1 ${inputClass}`} placeholder="bv. Aqua" />
        </label>
        <div>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Afzetmarkten {m.size === 0 ? '(niet beperkt: overal te koop)' : `(${m.size} landen)`}
          </p>
          <div className="mt-1">
            <MarketPicker value={m} onChange={setM} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            className={button}
            disabled={busy}
            onClick={() => run(() => saveBrandAndMarkets(productId, { brand: b, salesMarkets: [...m].sort(), version }), 'Opgeslagen.')}
          >
            {busy ? 'Opslaan…' : 'Merk en markten opslaan'}
          </button>
          {feedback}
        </div>
      </div>
    </Section>
  )
}

const toCents = (v: string) => {
  const t = v.trim().replace(/\s/g, '').replace(',', '.')
  if (t === '') return null
  const n = Number(t)
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : NaN
}
const fromCents = (m: number | null | undefined) => (m == null ? '' : (m / 100).toFixed(2).replace('.', ','))

export function RecommendedPriceEditor({
  productId,
  markets,
  current,
}: {
  productId: string
  markets: string[]
  current: RecommendedPrices | null
}) {
  const existing = current?.prices ?? []
  const currency0 = existing[0]?.currency ?? 'EUR'
  const [currency, setCurrency] = React.useState(currency0)
  const [visibleTo, setVisibleTo] = React.useState(current?.visibleTo ?? 'NETWORK')
  const [vat, setVat] = React.useState(String(existing.find(p => p.vatRatePercent != null)?.vatRatePercent ?? 21))
  const [base, setBase] = React.useState(fromCents(existing.find(p => !p.country && p.currency === currency0)?.priceMinor))
  const [perCountry, setPerCountry] = React.useState<Record<string, { price: string; vat: string }>>(() =>
    Object.fromEntries(
      existing
        .filter(p => p.country && p.currency === currency0)
        .map(p => [p.country as string, { price: fromCents(p.priceMinor), vat: p.vatRatePercent != null ? String(p.vatRatePercent) : '' }])
    )
  )
  const [open, setOpen] = React.useState<Record<string, boolean>>({})
  const [fill, setFill] = React.useState<Record<string, string>>({})
  const { busy, run, feedback } = useSave()
  const otherCurrencies = existing.filter(p => p.currency !== currency0)

  // Only the countries of the product's markets; with no markets, every continent.
  const limited = markets.length > 0
  const groups = CONTINENTS.map(c => ({ ...c, countries: limited ? c.countries.filter(x => markets.includes(x)) : c.countries })).filter(
    c => c.countries.length > 0
  )
  // Countries with a price outside the markets (set before the markets changed).
  const stray = Object.keys(perCountry).filter(c => limited && !markets.includes(c) && perCountry[c].price.trim() !== '')

  const setCountry = (code: string, patch: Partial<{ price: string; vat: string }>) =>
    setPerCountry(p => ({ ...p, [code]: { price: p[code]?.price ?? '', vat: p[code]?.vat ?? '', ...patch } }))

  const save = () => {
    const vatN = vat.trim() === '' ? null : Number(vat.replace(',', '.'))
    const prices: { currency: string; country: string | null; priceMinor: number; vatRatePercent: number | null }[] = []
    const b = toCents(base)
    if (Number.isNaN(b)) return Promise.resolve<WriteResult>({ ok: false, error: 'De standaard adviesprijs is geen bedrag.', problems: [] })
    if (b !== null) prices.push({ currency, country: null, priceMinor: b, vatRatePercent: vatN })
    for (const [code, v] of Object.entries(perCountry)) {
      const c = toCents(v.price)
      if (c === null) continue
      if (Number.isNaN(c)) return Promise.resolve<WriteResult>({ ok: false, error: `De prijs voor ${countryName(code)} is geen bedrag.`, problems: [] })
      const cv = v.vat.trim() === '' ? vatN : Number(v.vat.replace(',', '.'))
      prices.push({ currency, country: code, priceMinor: c, vatRatePercent: cv })
    }
    // Prices in other currencies stay as they are.
    for (const p of otherCurrencies) prices.push({ currency: p.currency, country: p.country ?? null, priceMinor: p.priceMinor, vatRatePercent: p.vatRatePercent ?? null })
    return saveRecommendedPrices(productId, { visibleTo, prices })
  }

  return (
    <Section
      title="Adviesprijs (aanbevolen verkoopprijs aan consumenten)"
      subtitle="Prijs inclusief btw. Alleen jij als producent stelt ze in; groothandels en retailers zien ze naast hun inkoopprijs, met de marge die overblijft."
    >
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-4">
          <label>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Munt</span>
            <input value={currency} onChange={e => setCurrency(e.target.value.toUpperCase())} maxLength={3} className={`mt-1 uppercase ${inputClass}`} />
          </label>
          <label>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Standaard btw %</span>
            <input value={vat} onChange={e => setVat(e.target.value)} inputMode="decimal" className={`mt-1 ${inputClass}`} />
          </label>
          <label>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Standaard adviesprijs</span>
            <input value={base} onChange={e => setBase(e.target.value)} inputMode="decimal" placeholder="bv. 249,00" className={`mt-1 ${inputClass}`} />
            <span className="mt-0.5 block text-[11px] text-slate-400">Voor elk land zonder eigen prijs.</span>
          </label>
          <label>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Zichtbaar voor</span>
            <select value={visibleTo} onChange={e => setVisibleTo(e.target.value)} className={`mt-1 ${inputClass}`}>
              <option value="NETWORK">Bedrijven op OSPI</option>
              <option value="PUBLIC">Iedereen (ook consumenten)</option>
            </select>
          </label>
        </div>

        <div>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Per land {limited ? `(de ${markets.length} landen van de afzetmarkten)` : '(geen afzetmarkten gekozen: alle landen)'}
          </p>
          <div className="mt-1 divide-y divide-slate-200/70 rounded-xl2 border border-slate-200/70 dark:divide-slate-800/70 dark:border-slate-800/70">
            {groups.map(g => {
              const filled = g.countries.filter(c => (perCountry[c]?.price ?? '').trim() !== '').length
              const isOpen = !!open[g.key]
              return (
                <div key={g.key}>
                  <button
                    type="button"
                    className="flex w-full items-center gap-1 px-3 py-2 text-left text-sm font-semibold"
                    onClick={() => setOpen(o => ({ ...o, [g.key]: !isOpen }))}
                  >
                    {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    {g.label}
                    <span className="ml-auto text-xs font-normal text-slate-500">
                      {filled === 0 ? 'standaardprijs' : `${filled} van ${g.countries.length} landen met eigen prijs`}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="space-y-2 px-3 pb-3">
                      <div className="flex flex-wrap items-end gap-2 rounded-xl2 bg-slate-50 p-2 dark:bg-slate-900/40">
                        <label className="w-40">
                          <span className="text-[11px] font-semibold text-slate-500">Prijs voor heel {g.label}</span>
                          <input
                            value={fill[g.key] ?? ''}
                            onChange={e => setFill(f => ({ ...f, [g.key]: e.target.value }))}
                            inputMode="decimal"
                            className={`mt-0.5 ${inputClass}`}
                          />
                        </label>
                        <button
                          type="button"
                          className={ghost}
                          onClick={() => g.countries.forEach(c => setCountry(c, { price: fill[g.key] ?? '' }))}
                        >
                          Invullen voor alle {g.countries.length} landen
                        </button>
                        <button type="button" className={ghost} onClick={() => g.countries.forEach(c => setCountry(c, { price: '' }))}>
                          Leegmaken
                        </button>
                      </div>
                      <div className="grid gap-x-6 gap-y-1 lg:grid-cols-2">
                        {[...g.countries]
                          .sort((a, b) => countryName(a).localeCompare(countryName(b), 'nl'))
                          .map(code => (
                            <div key={code} className="flex items-center gap-2 text-sm">
                              <span className="w-40 shrink-0 truncate" title={code}>
                                {countryName(code)}
                              </span>
                              <input
                                aria-label={`Adviesprijs ${countryName(code)}`}
                                value={perCountry[code]?.price ?? ''}
                                onChange={e => setCountry(code, { price: e.target.value })}
                                inputMode="decimal"
                                placeholder={base || '—'}
                                className={`min-w-0 flex-1 ${inputClass}`}
                              />
                              <input
                                aria-label={`Btw ${countryName(code)}`}
                                value={perCountry[code]?.vat ?? ''}
                                onChange={e => setCountry(code, { vat: e.target.value })}
                                inputMode="decimal"
                                placeholder={`${vat || '—'} %`}
                                className={`w-20 shrink-0 ${inputClass}`}
                              />
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          {stray.length > 0 && (
            <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">
              Prijzen voor landen buiten de afzetmarkten ({stray.map(countryName).join(', ')}) worden geweigerd: maak ze leeg of voeg die landen toe aan
              de afzetmarkten.
            </p>
          )}
          {otherCurrencies.length > 0 && (
            <p className="mt-2 text-xs text-slate-500">Er zijn ook {otherCurrencies.length} adviesprijzen in een andere munt; die blijven ongewijzigd.</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button className={button} disabled={busy} onClick={() => run(save, 'Adviesprijzen opgeslagen.')}>
            {busy ? 'Opslaan…' : 'Adviesprijzen opslaan'}
          </button>
          {feedback}
        </div>
      </div>
    </Section>
  )
}
