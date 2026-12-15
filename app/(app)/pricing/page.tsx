import Link from 'next/link'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge, Card, cellCls, inputCls, NoAccess, primaryBtn, rowCls, Table } from '@/components/ui/kit'
import { countryName } from '@/lib/countries'
import { ospi, softly, unlessForbidden, FORBIDDEN } from '@/lib/ospi/server'
import type { OfferView, PriceRuleOptions, PriceRuleView, SupplierPrice } from '@/lib/ospi/types'
import { NewOfferForm, OfferPrices, PreviewForm, RuleActions, RuleForm } from './forms'
import { BASIS_LABELS, money, ROLE_LABELS, ruleBadge } from './labels'

const COUNTRIES = ['BE', 'NL', 'LU', 'FR', 'DE']

function who(r: PriceRuleView) {
  if (r.customerName) return <span className="font-semibold">{r.customerName}</span>
  if (r.customerRole) return <span>{ROLE_LABELS[r.customerRole] ?? r.customerRole}</span>
  return <span className="text-slate-500">alle afnemers</span>
}

function scope(r: PriceRuleView) {
  const parts: string[] = []
  if (r.productCode) parts.push(r.productName ? `${r.productName} (${r.productCode})` : r.productCode)
  if (r.categoryCode) parts.push(`groep ${r.categoryNames?.nl || r.categoryNames?.en || r.categoryCode}`)
  if (r.brand) parts.push(`merk ${r.brand}`)
  if (r.currency) parts.push(r.currency)
  return parts.length ? parts.join(' · ') : 'alle producten'
}

function how(r: PriceRuleView) {
  if (r.method === 'FIXED') return `${money(r.priceMinor, r.currency ?? 'EUR')} vast`
  const p = `${r.percent?.toLocaleString('nl-BE')} %`
  return { DISCOUNT: `${p} korting op basisprijs`, RRP_MARGIN: `adviesprijs excl. btw − ${p} marge`, MARKUP: `inkoopprijs + ${p}` }[r.method] ?? r.method
}

export default async function PricingPage({ searchParams }: { searchParams: Promise<{ country?: string; q?: string }> }) {
  const sp = await searchParams
  const country = sp.country && /^[A-Z]{2}$/.test(sp.country) ? sp.country : 'BE'
  const [rules, options, supplier, offers] = await Promise.all([
    unlessForbidden(ospi<PriceRuleView[]>('/api/v1/price-rules')),
    softly(ospi<PriceRuleOptions>('/api/v1/price-rules/options'), { customers: [], categories: [], brands: [] } as PriceRuleOptions),
    softly(ospi<SupplierPrice[]>('/api/v1/supplier-prices', { query: { country, q: sp.q || undefined } }), [] as SupplierPrice[]),
    softly(ospi<(OfferView & { productName?: string | null })[]>('/api/v1/offers', { query: { status: 'ACTIVE' } }), [] as (OfferView & { productName?: string | null })[]),
  ])
  const names = new Map(supplier.map(s => [s.productCode, s.productName]))
  const offered = new Set(offers.map(o => o.productCode))

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Commercieel"
        title="Prijzen"
        subtitle="Je inkoopprijzen bij leveranciers en de prijsregels voor je eigen afnemers. De basisprijs en de prijs voor niet-klanten zet je op het aanbod van elk product."
      />

      <Card
        title="Inkoopprijzen bij je leveranciers"
        subtitle="Wat je leveranciers je aanbieden, met jouw prijs, de adviesprijs van de producent en de marge die voor jou overblijft."
      >
        <form className="mb-3 flex flex-wrap gap-2" action="/pricing">
          <input name="q" defaultValue={sp.q ?? ''} placeholder="Zoek product of merk" className={`${inputCls} max-w-xs`} />
          <select name="country" defaultValue={country} className={`${inputCls} max-w-[14rem]`}>
            {COUNTRIES.map(c => (
              <option key={c} value={c}>
                Adviesprijs {countryName(c)}
              </option>
            ))}
          </select>
          <button className={primaryBtn}>Toon</button>
        </form>
        {supplier.length === 0 ? (
          <p className="py-4 text-center text-sm text-slate-500">Nog geen aanbod van leveranciers. Verbind met een leverancier onder Partners.</p>
        ) : (
          <>
            {/* Phones: one card per product. */}
            <div className="space-y-2 md:hidden">
              {supplier.map(s => {
                const l = s.price
                return (
                  <div key={`${s.productId}-${l.offerId}`} className="rounded-xl2 border border-slate-200/70 p-3 dark:border-slate-800/70">
                    <p className="font-semibold">{s.productName}</p>
                    <p className="text-xs text-slate-500">
                      {s.brand ? `${s.brand} · ` : ''}
                      {l.seller.name}
                    </p>
                    <div className="mt-2 flex items-baseline justify-between gap-2">
                      <span className="text-lg font-semibold">
                        {l.unitPriceMinor != null ? money(l.unitPriceMinor, l.currency) : BASIS_LABELS[l.priceBasis] ?? l.priceBasis}
                      </span>
                      <span className="text-xs text-slate-500">basis {money(l.listUnitPriceMinor, l.currency)}</span>
                    </div>
                    {l.priceRule && (
                      <div className="mt-1">
                        <Badge tone="good">{ruleBadge(l.priceRule)}</Badge>
                      </div>
                    )}
                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                      Adviesprijs {money(l.recommendedRetailMinor, l.currency)}
                      {l.retailMarginPercent != null && ` · jouw marge ${l.retailMarginPercent.toLocaleString('nl-BE')} %`}
                    </p>
                  </div>
                )
              })}
            </div>
            <div className="hidden md:block">
              <Table head={['Product', 'Leverancier', 'Jouw prijs (excl. btw)', 'Basisprijs', 'Adviesprijs (incl. btw)', 'Jouw marge']}>
                {supplier.map(s => {
                  const l = s.price
                  return (
                    <tr key={`${s.productId}-${l.offerId}`} className={rowCls}>
                      <td className={cellCls}>
                        <p className="font-semibold">{s.productName}</p>
                        <p className="text-xs text-slate-500">
                          {s.brand ? `${s.brand} · ` : ''}
                          {s.categoryNames?.nl || s.categoryNames?.en || s.categoryCode}
                        </p>
                        <p className="font-mono text-[11px] text-slate-400">{s.productCode}</p>
                      </td>
                      <td className={cellCls}>{l.seller.name}</td>
                      <td className={cellCls}>
                        <p className="font-semibold">
                          {l.unitPriceMinor != null ? `${money(l.unitPriceMinor, l.currency)} / ${l.unit}` : BASIS_LABELS[l.priceBasis] ?? l.priceBasis}
                        </p>
                        {l.unitPriceMinor != null && (
                          <Badge tone={l.priceBasis === 'PARTNER_RULE' || l.priceBasis.startsWith('CUSTOMER') ? 'good' : 'neutral'}>
                            {l.priceRule ? ruleBadge(l.priceRule) : BASIS_LABELS[l.priceBasis] ?? l.priceBasis}
                          </Badge>
                        )}
                      </td>
                      <td className={`${cellCls} text-slate-500`}>{money(l.listUnitPriceMinor, l.currency)}</td>
                      <td className={cellCls}>{money(l.recommendedRetailMinor, l.currency)}</td>
                      <td className={cellCls}>{l.retailMarginPercent != null ? `${l.retailMarginPercent.toLocaleString('nl-BE')} %` : '—'}</td>
                    </tr>
                  )
                })}
              </Table>
            </div>
          </>
        )}
      </Card>

      <Card
        title="Jouw verkoopprijzen (aanbod)"
        subtitle="De basisprijs is wat klanten zonder eigen afspraak betalen; prijsregels hieronder geven korting of marge daarop. De prijs voor niet-klanten geldt alleen in sectoren waar OSPI bestellingen van niet-klanten toelaat."
      >
        {offers.length === 0 ? (
          <p className="pb-3 text-sm text-slate-500">Je biedt nog niets aan.</p>
        ) : (
          <div className="mb-4 divide-y divide-slate-200/70 rounded-xl2 border border-slate-200/70 dark:divide-slate-800/70 dark:border-slate-800/70">
            {offers.map(o => (
              <div key={o.id} className="flex flex-col gap-2 p-3 md:flex-row md:items-end md:justify-between">
                <div className="min-w-0">
                  <p className="font-semibold">{o.productName ?? names.get(o.productCode) ?? 'Product van een leverancier'}</p>
                  <p className="truncate font-mono text-[11px] text-slate-400">{o.productCode}</p>
                  {o.nonCustomerPriceMinor != null && !o.nonCustomerOrdersAllowed && (
                    <p className="text-[11px] text-amber-700 dark:text-amber-300">Niet-klanten mogen in deze categorie (nog) niet bestellen.</p>
                  )}
                </div>
                <OfferPrices offer={o} />
              </div>
            ))}
          </div>
        )}
        <NewOfferForm products={supplier.filter(s => !offered.has(s.productCode)).map(s => ({ code: s.productCode, name: s.productName }))} />
      </Card>

      {rules === FORBIDDEN ? (
        <NoAccess what="prijsregels" permission="offers:read" />
      ) : (
        <>
          <Card
            title="Prijsregels voor je afnemers"
            subtitle="Per afnemer, per type afnemer of voor iedereen; voor een productgroep, een merk, één product of een combinatie. De meest specifieke regel geldt. Een prijs die je op een aanbod voor één klant zet, gaat altijd voor."
          >
            <Table head={['Voor wie', 'Producten', 'Prijs', 'Geldig tot', '']} empty={rules.length === 0 && 'Nog geen prijsregels: afnemers betalen de basisprijs van je aanbod.'}>
              {rules.map(r => (
                <tr key={r.id} className={rowCls}>
                  <td className={cellCls}>{who(r)}</td>
                  <td className={cellCls}>{scope(r)}</td>
                  <td className={cellCls}>
                    {how(r)}
                    {r.note && <p className="text-xs italic text-slate-500">{r.note}</p>}
                  </td>
                  <td className={`${cellCls} text-slate-500`}>{r.validUntil ?? '—'}</td>
                  <td className={cellCls}>
                    <RuleActions rule={r} options={options} />
                  </td>
                </tr>
              ))}
            </Table>
            {options.customers.length === 0 && (
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                Je hebt nog geen afnemers. <Link href="/partners" className="font-semibold text-brand-700 hover:underline">Verbind met klanten</Link> om
                hen eigen prijzen te geven; regels voor iedereen of per type afnemer kan je al instellen.
              </p>
            )}
          </Card>
          <Card title="Prijsregel toevoegen">
            <RuleForm options={options} />
          </Card>
          <Card title="Controleer de prijs van een afnemer" subtitle="Zo ziet die afnemer jouw prijs, met de regel die ze bepaalt.">
            <PreviewForm options={options} />
          </Card>
        </>
      )}
    </div>
  )
}
