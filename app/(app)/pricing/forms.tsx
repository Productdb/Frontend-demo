'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { dangerBtn, inputCls, Notice, primaryBtn, secondaryBtn } from '@/components/ui/kit'
import type { OfferView, PriceLine, PriceRuleOptions, PriceRuleView } from '@/lib/ospi/types'
import { createOffer, deleteRule, previewPrice, saveRule, updateOfferPrices, type OfferState, type PreviewState, type RuleState } from './actions'
import { BASIS_LABELS, METHOD_HINTS, METHOD_LABELS, money, ROLE_LABELS } from './labels'

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{label}</span>
      <div className="mt-1">{children}</div>
      {hint && <span className="mt-0.5 block text-[11px] text-slate-400">{hint}</span>}
    </label>
  )
}

/** Create a rule, or (with `rule`) change one. */
export function RuleForm({ options, rule, onDone }: { options: PriceRuleOptions; rule?: PriceRuleView; onDone?: () => void }) {
  const [state, action, pending] = React.useActionState<RuleState, FormData>(saveRule, null)
  const [method, setMethod] = React.useState<string>(rule?.method ?? 'DISCOUNT')
  const formRef = React.useRef<HTMLFormElement>(null)
  React.useEffect(() => {
    if (state?.ok) {
      if (!rule) formRef.current?.reset()
      onDone?.()
    }
  }, [state, rule, onDone])
  const who = rule?.customerBusinessId ? `C:${rule.customerBusinessId}` : rule?.customerRole ? `R:${rule.customerRole}` : 'ALL'
  return (
    <form ref={formRef} action={action} className="space-y-3">
      {rule && <input type="hidden" name="id" value={rule.id} />}
      {state?.ok === false && <Notice tone="error">{state.error}</Notice>}
      {state?.ok && !rule && <Notice tone="success">Prijsregel toegevoegd.</Notice>}
      <div className="grid gap-3 md:grid-cols-3">
        <Field label="Voor wie" hint="Een regel voor één afnemer gaat voor op een regel voor een type afnemer, die voor op een regel voor iedereen.">
          <select name="who" defaultValue={who} className={inputCls}>
            <option value="ALL">Alle afnemers</option>
            <optgroup label="Type afnemer">
              {Object.entries(ROLE_LABELS).map(([r, l]) => (
                <option key={r} value={`R:${r}`}>
                  {l[0].toUpperCase() + l.slice(1)}
                </option>
              ))}
            </optgroup>
            <optgroup label="Eén afnemer">
              {options.customers.map(c => (
                <option key={c.businessId} value={`C:${c.businessId}`}>
                  {c.name} ({c.businessId})
                </option>
              ))}
            </optgroup>
          </select>
        </Field>
        <Field label="Productgroep" hint="Een OSPI-categorie; geldt ook voor alle categorieën eronder.">
          <select name="categoryCode" defaultValue={rule?.categoryCode ?? ''} className={inputCls}>
            <option value="">Alle productgroepen</option>
            {options.categories.map(c => (
              <option key={c.value} value={c.value}>
                {c.label} ({c.value})
              </option>
            ))}
          </select>
        </Field>
        <Field label="Merk">
          <select name="brand" defaultValue={rule?.brand ?? ''} className={inputCls}>
            <option value="">Alle merken</option>
            {options.brands.map(b => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Eén product (OSPI-code)" hint="Optioneel. Leeg = alle producten binnen groep en merk.">
          <input name="productCode" defaultValue={rule?.productCode ?? ''} className={inputCls} placeholder="OSPI-…" />
        </Field>
        <Field label="Manier" hint={METHOD_HINTS[method]}>
          <select name="method" value={method} onChange={e => setMethod(e.target.value)} className={inputCls}>
            {Object.entries(METHOD_LABELS).map(([m, l]) => (
              <option key={m} value={m}>
                {l}
              </option>
            ))}
          </select>
        </Field>
        {method === 'FIXED' ? (
          <Field label="Prijs per eenheid, excl. btw">
            <input name="price" required inputMode="decimal" defaultValue={rule?.priceMinor != null ? (rule.priceMinor / 100).toFixed(2).replace('.', ',') : ''} className={inputCls} />
          </Field>
        ) : (
          <Field label="Percentage">
            <input name="percent" required inputMode="decimal" defaultValue={rule?.percent ?? ''} className={inputCls} placeholder="bv. 15" />
          </Field>
        )}
        <Field label="Munt" hint={method === 'FIXED' ? 'Verplicht bij een vaste prijs.' : 'Optioneel: alleen aanbod in deze munt.'}>
          <input name="currency" defaultValue={rule?.currency ?? (method === 'FIXED' ? 'EUR' : '')} maxLength={3} className={`${inputCls} uppercase`} />
        </Field>
        <Field label="Geldig tot">
          <input name="validUntil" type="date" defaultValue={rule?.validUntil ?? ''} className={inputCls} />
        </Field>
        <Field label="Opmerking">
          <input name="note" defaultValue={rule?.note ?? ''} className={inputCls} />
        </Field>
      </div>
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className={primaryBtn}>
          {pending ? 'Opslaan…' : rule ? 'Regel opslaan' : 'Regel toevoegen'}
        </button>
        {rule && onDone && (
          <button type="button" className={secondaryBtn} onClick={onDone}>
            Annuleren
          </button>
        )}
      </div>
    </form>
  )
}

export function RuleActions({ rule, options }: { rule: PriceRuleView; options: PriceRuleOptions }) {
  const router = useRouter()
  const [editing, setEditing] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  if (editing)
    return (
      <div className="min-w-[18rem]">
        <RuleForm options={options} rule={rule} onDone={() => setEditing(false)} />
      </div>
    )
  return (
    <div className="flex flex-wrap gap-2">
      <button className={secondaryBtn} onClick={() => setEditing(true)}>
        Wijzigen
      </button>
      <button
        className={dangerBtn}
        disabled={busy}
        onClick={async () => {
          setBusy(true)
          const r = await deleteRule(rule.id)
          setBusy(false)
          if (!r.ok) setError(r.error)
          else router.refresh()
        }}
      >
        {busy ? 'Verwijderen…' : 'Verwijderen'}
      </button>
      {error && <span className="text-xs text-rose-700">{error}</span>}
    </div>
  )
}

export function PreviewForm({ options }: { options: PriceRuleOptions }) {
  const [state, action, pending] = React.useActionState<PreviewState, FormData>(previewPrice, null)
  return (
    <form action={action} className="space-y-3">
      <div className="grid gap-3 md:grid-cols-4">
        <select name="customer" required className={inputCls} defaultValue="">
          <option value="" disabled>
            Kies een afnemer
          </option>
          {options.customers.map(c => (
            <option key={c.businessId} value={c.businessId}>
              {c.name}
            </option>
          ))}
        </select>
        <input name="code" required className={inputCls} placeholder="OSPI-code van het product" />
        <input name="quantity" inputMode="decimal" className={inputCls} placeholder="Aantal (optioneel)" />
        <button type="submit" disabled={pending} className={primaryBtn}>
          {pending ? 'Berekenen…' : 'Toon prijs'}
        </button>
      </div>
      {state?.ok === false && <Notice tone="error">{state.error}</Notice>}
      {state?.ok && state.data.length === 0 && <Notice tone="warn">Je biedt dit product (nog) niet aan.</Notice>}
      {state?.ok &&
        state.data.map((l: PriceLine) => (
          <Notice key={l.offerId} tone="success">
            Deze afnemer betaalt <strong>{money(l.unitPriceMinor, l.currency)}</strong> per {l.unit} ({BASIS_LABELS[l.priceBasis] ?? l.priceBasis}
            {l.priceRule ? `: ${METHOD_LABELS[l.priceRule.method]}${l.priceRule.percent != null ? ` ${l.priceRule.percent} %` : ''}` : ''}). Basisprijs{' '}
            {money(l.listUnitPriceMinor, l.currency)}
            {l.recommendedRetailMinor != null && (
              <>
                , adviesprijs {money(l.recommendedRetailMinor, l.currency)} incl. btw
                {l.retailMarginPercent != null && `, marge voor de afnemer ${l.retailMarginPercent} %`}
              </>
            )}
            .
          </Notice>
        ))}
    </form>
  )
}

const toCents = (v: string) => {
  const t = v.trim().replace(/\s/g, '').replace(',', '.')
  if (t === '') return null
  const n = Number(t)
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : NaN
}
const show = (m: number | null | undefined) => (m == null ? '' : (m / 100).toFixed(2).replace('.', ','))

/** Inline edit of an offer's base price and price for non-customers. */
export function OfferPrices({ offer }: { offer: OfferView }) {
  const router = useRouter()
  const [base, setBase] = React.useState(show(offer.listPriceMinor))
  const [nc, setNc] = React.useState(show(offer.nonCustomerPriceMinor))
  const [busy, setBusy] = React.useState(false)
  const [msg, setMsg] = React.useState<string | null>(null)
  const dirty = base !== show(offer.listPriceMinor) || nc !== show(offer.nonCustomerPriceMinor)
  return (
    <div className="flex flex-wrap items-end gap-2">
      <label className="w-28">
        <span className="text-[11px] text-slate-500">Basisprijs</span>
        <input value={base} onChange={e => setBase(e.target.value)} inputMode="decimal" placeholder="op aanvraag" className={inputCls} />
      </label>
      <label className="w-28">
        <span className="text-[11px] text-slate-500">Niet-klanten</span>
        <input value={nc} onChange={e => setNc(e.target.value)} inputMode="decimal" placeholder="—" className={inputCls} />
      </label>
      {dirty && (
        <button
          className={primaryBtn}
          disabled={busy}
          onClick={async () => {
            const b = toCents(base)
            const n = toCents(nc)
            if (Number.isNaN(b) || Number.isNaN(n)) return setMsg('Geef bedragen zoals 12,50.')
            setBusy(true)
            const r = await updateOfferPrices(offer.id, offer.version ?? 1, b, n)
            setBusy(false)
            if (!r.ok) setMsg(r.error)
            else {
              setMsg(null)
              router.refresh()
            }
          }}
        >
          {busy ? 'Opslaan…' : 'Opslaan'}
        </button>
      )}
      {msg && <span className="w-full text-xs text-rose-700">{msg}</span>}
    </div>
  )
}

/** Offer a product to your customers, picked from your suppliers' products or by OSPI code. */
export function NewOfferForm({ products }: { products: { code: string; name: string }[] }) {
  const [state, action, pending] = React.useActionState<OfferState, FormData>(createOffer, null)
  return (
    <form action={action} className="space-y-3">
      {state?.ok === false && <Notice tone="error">{state.error}</Notice>}
      {state?.ok && <Notice tone="success">Aanbod toegevoegd.</Notice>}
      <div className="grid gap-3 md:grid-cols-4">
        <Field label="Product">
          <input name="productCode" list="offer-products" required className={inputCls} placeholder="OSPI-code" />
          <datalist id="offer-products">
            {products.map(p => (
              <option key={p.code} value={p.code}>
                {p.name}
              </option>
            ))}
          </datalist>
        </Field>
        <Field label="Basisprijs excl. btw" hint="Je standaard verkoopprijs aan klanten (basis groothandelsprijs).">
          <input name="base" inputMode="decimal" className={inputCls} />
        </Field>
        <Field label="Prijs voor niet-klanten" hint="Optioneel, voor dringende bestellingen. Alleen in sectoren waar OSPI dat toelaat.">
          <input name="nonCustomer" inputMode="decimal" className={inputCls} />
        </Field>
        <div className="flex items-end">
          <button type="submit" disabled={pending} className={primaryBtn}>
            {pending ? 'Toevoegen…' : 'Aanbieden'}
          </button>
        </div>
      </div>
    </form>
  )
}
