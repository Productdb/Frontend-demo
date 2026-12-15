'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { wireOf } from '@/lib/ospi/attributeForm'
import {
  createBatch,
  createOffer,
  createSerials,
  createVariant,
  publishCurrentDefinition,
  updateOfferPrices,
  withdrawOffer,
  type WriteResult,
} from '@/app/(app)/products/[id]/actions'

const inputClass =
  'w-full rounded-xl2 border border-slate-200/70 bg-white/80 px-2.5 py-1.5 text-sm outline-none focus:border-brand-300 focus:bg-white dark:border-slate-800/70 dark:bg-slate-900/30'
const button =
  'rounded-xl2 bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60'
const ghost =
  'rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-1.5 text-sm font-semibold shadow-sm hover:bg-white disabled:opacity-60 dark:border-slate-800/70 dark:bg-slate-900/30'

const str = (f: FormData, k: string) => {
  const v = f.get(k)
  return typeof v === 'string' && v.trim() !== '' ? v.trim() : null
}
const num = (f: FormData, k: string) => {
  const v = str(f, k)
  if (v === null) return null
  const n = Number(v.replace(',', '.'))
  return Number.isFinite(n) ? n : null
}
/** A date input (yyyy-mm-dd) as the start of that day in UTC, which OSPI's timestamps take. */
const day = (f: FormData, k: string) => {
  const v = str(f, k)
  return v ? `${v}T00:00:00Z` : null
}

function Field({ label, hint, children, wide }: { label: string; hint?: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={wide ? 'sm:col-span-2' : undefined}>
      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{label}</span>
      <div className="mt-1">{children}</div>
      {hint && <span className="mt-0.5 block text-xs text-slate-400">{hint}</span>}
    </label>
  )
}

/**
 * A collapsible "new …" form: closed it is one button, open it posts through `submit` and
 * shows OSPI's message on failure. Closes and refreshes the page on success.
 */
function CreateCard({
  title,
  open: openLabel,
  submitLabel,
  submit,
  children,
  extra,
}: {
  title: string
  open: string
  submitLabel: string
  submit: (form: FormData) => Promise<WriteResult>
  children: React.ReactNode
  extra?: (r: WriteResult) => React.ReactNode
}) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const [result, setResult] = React.useState<WriteResult | null>(null)
  const [done, setDone] = React.useState(false)

  if (!open) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <button
          className={button}
          onClick={() => {
            setOpen(true)
            setDone(false)
          }}
        >
          {openLabel}
        </button>
        {done && <span className="text-sm text-emerald-700 dark:text-emerald-300">Aangemaakt.</span>}
      </div>
    )
  }

  return (
    <form
      className="rounded-xl2 border border-slate-200/70 bg-slate-50/60 p-4 dark:border-slate-800/70 dark:bg-slate-900/30"
      onSubmit={async e => {
        e.preventDefault()
        setBusy(true)
        setResult(null)
        const r = await submit(new FormData(e.currentTarget))
        setBusy(false)
        if (!r.ok) {
          setResult(r)
          return
        }
        setOpen(false)
        setDone(true)
        router.refresh()
      }}
    >
      <h4 className="text-sm font-semibold">{title}</h4>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>
      {result && !result.ok && (
        <div role="alert" className="mt-3 text-sm text-rose-700 dark:text-rose-300">
          <p>{result.error}</p>
          {result.problems.length > 0 && (
            <ul className="mt-1 list-disc pl-5 text-xs">
              {result.problems.map((p, i) => (
                <li key={i}>
                  {p.path}: {p.message}
                </li>
              ))}
            </ul>
          )}
          {extra?.(result)}
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={ghost} onClick={() => setOpen(false)} disabled={busy}>
          Annuleren
        </button>
        <button type="submit" className={button} disabled={busy}>
          {busy ? 'Bezig…' : submitLabel}
        </button>
      </div>
    </form>
  )
}

export type Axis = { attribute: string; name: string; dataType: string; unit?: string | null; options?: { code: string; name: string }[] }

export function NewVariantForm({ productId, productName, axes }: { productId: string; productName: string; axes: Axis[] }) {
  return (
    <CreateCard
      title="Nieuwe variant"
      open="Variant toevoegen"
      submitLabel="Variant aanmaken"
      submit={f =>
        createVariant(productId, {
          name: str(f, 'name') ?? '',
          description: str(f, 'description'),
          variantCode: str(f, 'variantCode')?.toUpperCase() ?? null,
          attributes: Object.fromEntries(
            axes.map(a => [a.attribute, wireOf(a, str(f, `axis:${a.attribute}`) ?? '')]).filter(([, v]) => v !== null)
          ),
        })
      }
    >
      <Field label="Naam" wide>
        <input name="name" required defaultValue={`${productName} `} className={inputClass} />
      </Field>
      <Field label="Variantcode" hint="1 tot 4 tekens (A-Z, 0-9). Leeg: het volgende nummer (0001, 0002, …).">
        <input name="variantCode" maxLength={4} className={`${inputClass} uppercase`} />
      </Field>
      <Field label="Beschrijving">
        <input name="description" className={inputClass} />
      </Field>
      {axes.map(a => (
        <Field key={a.attribute} label={`${a.name}${a.unit ? ` (${a.unit})` : ''} *`} hint="Variantas: verplicht per variant.">
          {a.dataType === 'BOOLEAN' ? (
            <select name={`axis:${a.attribute}`} required className={inputClass}>
              <option value="">—</option>
              <option value="true">Ja</option>
              <option value="false">Nee</option>
            </select>
          ) : a.options?.length ? (
            <select name={`axis:${a.attribute}`} required className={inputClass}>
              <option value="">—</option>
              {a.options.map(o => (
                <option key={o.code} value={o.code}>
                  {o.name}
                </option>
              ))}
            </select>
          ) : (
            <input name={`axis:${a.attribute}`} required className={inputClass} />
          )}
        </Field>
      ))}
    </CreateCard>
  )
}

/** Batches need a published revision; without one the form offers to publish the current definition. */
export function NewBatchForm({ productId, hasRevision }: { productId: string; hasRevision: boolean }) {
  const router = useRouter()
  const [publishing, setPublishing] = React.useState(false)
  const [pubError, setPubError] = React.useState<string | null>(null)

  const publish = async () => {
    setPublishing(true)
    setPubError(null)
    const r = await publishCurrentDefinition(productId)
    setPublishing(false)
    if (!r.ok) setPubError(r.error)
    else router.refresh()
  }

  if (!hasRevision) {
    return (
      <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
        <p>
          Een batch hoort bij een vastgelegde productdefinitie (revisie), zodat later altijd terug te vinden is met welke attributen en
          samenstelling hij gemaakt werd. Dit product heeft nog geen gepubliceerde revisie.
        </p>
        <button className={button} disabled={publishing} onClick={publish}>
          {publishing ? 'Vastleggen…' : 'Huidige definitie vastleggen'}
        </button>
        {pubError && <p className="text-rose-700 dark:text-rose-300">{pubError}</p>}
      </div>
    )
  }

  return (
    <CreateCard
      title="Nieuwe batch"
      open="Batch toevoegen"
      submitLabel="Batch aanmaken"
      submit={f =>
        createBatch(productId, {
          number: str(f, 'number')?.toUpperCase() ?? null,
          lotReference: str(f, 'lotReference'),
          producedFrom: day(f, 'producedFrom'),
          producedTo: day(f, 'producedTo'),
          quantity: num(f, 'quantity'),
          unit: str(f, 'unit'),
          notes: str(f, 'notes'),
        })
      }
    >
      <Field label="Batchnummer" hint="Tot 20 tekens (A-Z, 0-9). Leeg: volgend nummer.">
        <input name="number" maxLength={20} className={`${inputClass} uppercase`} />
      </Field>
      <Field label="Eigen lotnummer">
        <input name="lotReference" className={inputClass} />
      </Field>
      <Field label="Geproduceerd van">
        <input name="producedFrom" type="date" className={inputClass} />
      </Field>
      <Field label="Geproduceerd tot">
        <input name="producedTo" type="date" className={inputClass} />
      </Field>
      <Field label="Hoeveelheid">
        <input name="quantity" inputMode="decimal" className={inputClass} />
      </Field>
      <Field label="Eenheid" hint="Bv. pcs, kg">
        <input name="unit" className={inputClass} />
      </Field>
      <Field label="Notities" wide>
        <input name="notes" className={inputClass} />
      </Field>
    </CreateCard>
  )
}

export function NewSerialsForm({
  productId,
  hasRevision,
  batches,
}: {
  productId: string
  hasRevision: boolean
  batches: { id: string; number: string }[]
}) {
  if (!hasRevision && batches.length === 0) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">Leg eerst de productdefinitie vast (zie Batches) voor je serienummers aanmaakt.</p>
  }
  return (
    <CreateCard
      title="Nieuwe serienummers"
      open="Serienummers toevoegen"
      submitLabel="Aanmaken"
      submit={f => {
        const refs = (str(f, 'references') ?? '')
          .split(/[\n,;]+/)
          .map(s => s.trim())
          .filter(Boolean)
        return createSerials(productId, {
          ...(refs.length ? { references: refs } : { count: Math.max(1, Math.min(1000, Math.trunc(num(f, 'count') ?? 1))) }),
          batchId: str(f, 'batchId'),
          producedAt: day(f, 'producedAt'),
        })
      }}
    >
      <Field label="Aantal" hint="1 tot 1000, genummerd door OSPI. Genegeerd als je eigen nummers invult.">
        <input name="count" type="number" min={1} max={1000} defaultValue={1} className={inputClass} />
      </Field>
      <Field label="Batch">
        <select name="batchId" className={inputClass}>
          <option value="">Geen batch</option>
          {batches.map(b => (
            <option key={b.id} value={b.id}>
              {b.number}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Eigen serienummers" hint="Je eigen nummers zoals op het product, één per regel (of gescheiden door komma's), max. 1000. OSPI geeft elk stuk daarnaast een intern volgnummer." wide>
        <textarea name="references" rows={3} className={inputClass} />
      </Field>
      <Field label="Geproduceerd op">
        <input name="producedAt" type="date" className={inputClass} />
      </Field>
    </CreateCard>
  )
}

const audiences = [
  ['PARTNERS', 'Partners'],
  ['NETWORK', 'OSPI-netwerk'],
  ['PUBLIC', 'Iedereen'],
] as const

export function NewOfferForm({ productId, productCode }: { productId: string; productCode: string }) {
  return (
    <CreateCard
      title="Nieuw aanbod"
      open="Aanbod toevoegen"
      submitLabel="Aanbod aanmaken"
      submit={f => {
        const price = num(f, 'price')
        const nonCustomer = num(f, 'nonCustomerPrice')
        return createOffer(productId, {
          productCode,
          currency: (str(f, 'currency') ?? 'EUR').toUpperCase(),
          unit: str(f, 'unit')?.toUpperCase() ?? null,
          listPriceMinor: price === null ? null : Math.round(price * 100),
          vatRatePercent: num(f, 'vat'),
          minOrderQty: num(f, 'minOrderQty'),
          leadTimeDays: num(f, 'leadTimeDays'),
          visibleTo: str(f, 'visibleTo') ?? 'PARTNERS',
          priceVisibleTo: str(f, 'priceVisibleTo') ?? 'PARTNERS',
          nonCustomerPriceMinor: nonCustomer === null ? null : Math.round(nonCustomer * 100),
          note: str(f, 'note'),
        })
      }}
    >
      <Field
        label="Basisprijs per eenheid, excl. btw"
        hint="Je standaardprijs voor afnemers (voor een groothandel: de basis groothandelsprijs). Kortingen per partner stel je in onder Prijzen. Leeg: prijs op aanvraag."
      >
        <input name="price" inputMode="decimal" className={inputClass} />
      </Field>
      <Field
        label="Prijs voor niet-klanten, excl. btw"
        hint="Optioneel: voor dringende bestellingen door bedrijven die geen klant zijn. Alleen in sectoren waar OSPI dat toelaat."
      >
        <input name="nonCustomerPrice" inputMode="decimal" className={inputClass} />
      </Field>
      <Field label="Munt">
        <input name="currency" defaultValue="EUR" maxLength={3} className={`${inputClass} uppercase`} />
      </Field>
      <Field label="Eenheid" hint="UN/CEFACT-code, bv. PCE (stuk), MTR, KGM">
        <input name="unit" defaultValue="PCE" className={`${inputClass} uppercase`} />
      </Field>
      <Field label="Btw %">
        <input name="vat" inputMode="decimal" defaultValue="21" className={inputClass} />
      </Field>
      <Field label="Minimum bestelhoeveelheid">
        <input name="minOrderQty" inputMode="decimal" defaultValue="1" className={inputClass} />
      </Field>
      <Field label="Levertijd (dagen)">
        <input name="leadTimeDays" type="number" min={0} className={inputClass} />
      </Field>
      <Field label="Aanbod zichtbaar voor">
        <select name="visibleTo" defaultValue="PARTNERS" className={inputClass}>
          {audiences.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Prijs zichtbaar voor">
        <select name="priceVisibleTo" defaultValue="PARTNERS" className={inputClass}>
          <option value="NOBODY">Niemand (prijs op aanvraag)</option>
          {audiences.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Opmerking" wide>
        <input name="note" className={inputClass} />
      </Field>
    </CreateCard>
  )
}

export function WithdrawOfferButton({ productId, offerId }: { productId: string; offerId: string }) {
  const router = useRouter()
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  return (
    <span>
      <button
        className="text-xs font-semibold text-rose-700 hover:underline disabled:opacity-60 dark:text-rose-300"
        disabled={busy}
        onClick={async () => {
          setBusy(true)
          const r = await withdrawOffer(productId, offerId)
          setBusy(false)
          if (!r.ok) setError(r.error)
          else router.refresh()
        }}
      >
        {busy ? 'Intrekken…' : 'Intrekken'}
      </button>
      {error && <span className="block text-xs text-rose-700">{error}</span>}
    </span>
  )
}

/** Change an offer's base price and its price for non-customers in place. */
export function OfferPriceEditor({
  productId,
  offerId,
  version,
  listPriceMinor,
  nonCustomerPriceMinor,
}: {
  productId: string
  offerId: string
  version: number
  listPriceMinor: number | null
  nonCustomerPriceMinor: number | null
}) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const show = (m: number | null) => (m == null ? '' : (m / 100).toFixed(2).replace('.', ','))
  const [list, setList] = React.useState(show(listPriceMinor))
  const [nc, setNc] = React.useState(show(nonCustomerPriceMinor))
  const cents = (v: string) => {
    const t = v.trim().replace(',', '.')
    if (t === '') return null
    const n = Number(t)
    return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : NaN
  }
  if (!open)
    return (
      <button className="text-xs font-semibold text-brand-700 hover:underline dark:text-brand-300" onClick={() => setOpen(true)}>
        Prijzen wijzigen
      </button>
    )
  return (
    <span className="flex flex-wrap items-end gap-2">
      <label className="w-28">
        <span className="text-[11px] text-slate-500">Basisprijs</span>
        <input value={list} onChange={e => setList(e.target.value)} inputMode="decimal" className={inputClass} />
      </label>
      <label className="w-28">
        <span className="text-[11px] text-slate-500">Niet-klanten</span>
        <input value={nc} onChange={e => setNc(e.target.value)} inputMode="decimal" className={inputClass} />
      </label>
      <button
        className={button}
        disabled={busy}
        onClick={async () => {
          const l = cents(list)
          const n = cents(nc)
          if (Number.isNaN(l) || Number.isNaN(n)) return setError('Geef bedragen zoals 12,50.')
          setBusy(true)
          const r = await updateOfferPrices(productId, offerId, { version, listPriceMinor: l, nonCustomerPriceMinor: n })
          setBusy(false)
          if (!r.ok) setError(r.error)
          else {
            setOpen(false)
            router.refresh()
          }
        }}
      >
        {busy ? 'Opslaan…' : 'Opslaan'}
      </button>
      <button className={ghost} onClick={() => setOpen(false)}>
        Annuleren
      </button>
      {error && <span className="block w-full text-xs text-rose-700">{error}</span>}
    </span>
  )
}
