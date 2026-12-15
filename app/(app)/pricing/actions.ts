'use server'

import { revalidatePath } from 'next/cache'
import { attempt, text, type ActionResult } from '@/lib/ospi/actions'
import { ospi } from '@/lib/ospi/server'
import type { PriceLine, PriceRuleView } from '@/lib/ospi/types'

/** Euro text ("12,50") to cents; null when empty, NaN when it is not an amount. */
function cents(v: string | null): number | null {
  if (v === null) return null
  const n = Number(v.replace(/\s/g, '').replace(',', '.'))
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : NaN
}

export type RuleState = ActionResult<{ id: string }> | null

/** POST /price-rules (or PUT /price-rules/{id} when the form carries an id). */
export async function saveRule(_prev: RuleState, form: FormData): Promise<RuleState> {
  const who = text(form, 'who') ?? 'ALL'
  const method = text(form, 'method') ?? 'DISCOUNT'
  const price = cents(text(form, 'price'))
  const pct = text(form, 'percent')
  if (Number.isNaN(price)) return { ok: false, error: 'Geef de prijs als bedrag, bv. 12,50.' }
  const body = {
    customerBusinessId: who.startsWith('C:') ? who.slice(2) : null,
    customerRole: who.startsWith('R:') ? who.slice(2) : null,
    categoryCode: text(form, 'categoryCode'),
    brand: text(form, 'brand'),
    productCode: text(form, 'productCode'),
    currency: text(form, 'currency'),
    method,
    percent: method === 'FIXED' || pct === null ? null : Number(pct.replace(',', '.')),
    priceMinor: method === 'FIXED' ? price : null,
    validUntil: text(form, 'validUntil'),
    note: text(form, 'note'),
  }
  const id = text(form, 'id')
  const res = await attempt(() =>
    ospi<PriceRuleView>(id ? `/api/v1/price-rules/${encodeURIComponent(id)}` : '/api/v1/price-rules', {
      method: id ? 'PUT' : 'POST',
      body,
    })
  )
  if (!res.ok) return res
  revalidatePath('/pricing')
  return { ok: true, data: { id: res.data.id } }
}

export async function deleteRule(id: string) {
  const res = await attempt(() => ospi(`/api/v1/price-rules/${encodeURIComponent(id)}`, { method: 'DELETE' }))
  revalidatePath('/pricing')
  return res
}

export type PreviewState = ActionResult<PriceLine[]> | null

/** GET /price-rules/preview: your price for a product as one customer sees it. */
export async function previewPrice(_prev: PreviewState, form: FormData): Promise<PreviewState> {
  const customer = text(form, 'customer')
  const code = text(form, 'code')
  if (!customer || !code) return { ok: false, error: 'Kies een afnemer en geef een OSPI-code.' }
  return attempt(() =>
    ospi<PriceLine[]>('/api/v1/price-rules/preview', {
      query: { customerBusinessId: customer, code, quantity: text(form, 'quantity') ?? undefined, country: text(form, 'country') ?? undefined },
    })
  )
}

export type OfferState = ActionResult<{ id: string }> | null

/** Offer a product (yours or a supplier's) to your customers: base price and non-customer price. */
export async function createOffer(_prev: OfferState, form: FormData): Promise<OfferState> {
  const code = text(form, 'productCode')
  if (!code) return { ok: false, error: 'Kies een product.' }
  const base = cents(text(form, 'base'))
  const nonCustomer = cents(text(form, 'nonCustomer'))
  if (Number.isNaN(base) || Number.isNaN(nonCustomer)) return { ok: false, error: 'Geef bedragen zoals 12,50.' }
  const res = await attempt(() =>
    ospi<{ id: string }>('/api/v1/offers', {
      method: 'POST',
      body: {
        productCode: code,
        currency: 'EUR',
        listPriceMinor: base,
        vatRatePercent: 21,
        nonCustomerPriceMinor: nonCustomer,
        visibleTo: 'PARTNERS',
        priceVisibleTo: 'PARTNERS',
      },
    })
  )
  if (!res.ok) return res
  revalidatePath('/pricing')
  return { ok: true, data: { id: res.data.id } }
}

/** Change an offer's base price and price for non-customers (null clears). */
export async function updateOfferPrices(offerId: string, version: number, base: number | null, nonCustomer: number | null) {
  const res = await attempt(() =>
    ospi(`/api/v1/offers/${encodeURIComponent(offerId)}`, {
      method: 'PATCH',
      body: { version, listPriceMinor: base, nonCustomerPriceMinor: nonCustomer },
    })
  )
  revalidatePath('/pricing')
  return res
}
