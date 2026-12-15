'use client'

import * as React from 'react'
import { clsx } from 'clsx'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { ProductDetail } from '@/lib/mock/productDetail'
import { OspiCodeBreakdown } from '@/components/ospi/OspiCodeBreakdown'

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-xl2 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-900/60 dark:text-slate-200">
      {children}
    </span>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="surface p-4">
      <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
      <div className="mt-3 text-sm text-slate-700 dark:text-slate-200">{children}</div>
    </div>
  )
}

const tabs = [
  { key: 'overview', label: 'Overzicht' },
  { key: 'attributes', label: 'Attributen' },
  { key: 'footprint', label: 'Versies, samenstelling & CO₂' },
  { key: 'compliance', label: 'Paspoort (DPP)' },
  { key: 'dpppage', label: 'Paspoortpagina' },
  { key: 'media', label: 'Media' },
  { key: 'documents', label: 'Documenten' },
  { key: 'certificates', label: 'Certificaten' },
  { key: 'content', label: 'Content' },
  { key: 'variants', label: 'Varianten & exemplaren' },
  { key: 'distribution', label: 'Distributie' },
  { key: 'audit', label: 'Historiek' },
] as const

type SaveFn = (
  id: string,
  input: { name: string; description: string; version: number }
) => Promise<{ ok: true } | { ok: false; error: string }>

export type TabKey = (typeof tabs)[number]['key']

// Tabs with OSPI data without a panel of their own; the others need a panel from the page.
const liveTabs = new Set<TabKey>(['overview', 'attributes', 'variants', 'documents'])

export function ProductDetailView({
  data,
  onSave,
  panels = {},
  initialTab = 'overview',
  notice,
  statusControl,
}: {
  data: ProductDetail
  onSave?: SaveFn
  /** OSPI-fed content per tab, rendered by the page (server or client components). */
  panels?: Partial<Record<TabKey, React.ReactNode>>
  initialTab?: TabKey
  /** Shown above the tabs, e.g. the next steps right after registering. */
  notice?: React.ReactNode
  /** Replaces the status pill with a control, e.g. the lifecycle status for OSPI products. */
  statusControl?: React.ReactNode
}) {
  const router = useRouter()
  const live = data.live === true
  const [active, setActive] = React.useState<TabKey>(initialTab)
  const [editing, setEditing] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [saveError, setSaveError] = React.useState<string | null>(null)
  const [draft, setDraft] = React.useState(() => {
    // Demo data: drafts persist per head product in localStorage. OSPI data saves to the API.
    if (live || typeof window === 'undefined') return null as any
    const key = `pdb:draft:${data.id}`
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  })

  const current = (draft ? { ...data, ...draft } : data) as ProductDetail

  const saveDraft = async () => {
    if (live && onSave) {
      setSaving(true)
      setSaveError(null)
      const res = await onSave(data.id, {
        name: draft?.title ?? data.title,
        description: draft?.descriptions?.nl ?? data.descriptions.nl,
        version: data.version ?? 0,
      })
      setSaving(false)
      if (!res.ok) {
        setSaveError(res.error)
        return
      }
      setDraft(null)
      setEditing(false)
      router.refresh()
      return
    }
    if (typeof window === 'undefined') return
    const key = `pdb:draft:${data.id}`
    window.localStorage.setItem(key, JSON.stringify(draft || {}))
    setEditing(false)
  }

  const discardDraft = () => {
    setSaveError(null)
    if (live) {
      setDraft(null)
      setEditing(false)
      return
    }
    if (typeof window === 'undefined') return
    const key = `pdb:draft:${data.id}`
    window.localStorage.removeItem(key)
    setDraft(null)
    setEditing(false)
  }

  const completenessPct = Math.round(current.completeness * 100)
  const dppPct = Math.round(current.dpp.completeness * 100)

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-xs font-semibold text-brand-700 dark:text-brand-200">Product</p>
          {editing ? (
            <input
              value={draft?.title ?? current.title}
              onChange={e => setDraft((d: any) => ({ ...(d || {}), title: e.target.value }))}
              className="mt-1 w-full max-w-[720px] rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2 text-2xl font-semibold tracking-tight outline-none focus:border-brand-300 focus:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 md:text-3xl"
            />
          ) : (
            <h2 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">{current.title}</h2>
          )}
          <p className="mt-1 max-w-3xl text-sm text-slate-600 dark:text-slate-300">{current.subtitle}</p>

          <div className="mt-3 flex flex-wrap gap-2">
            <Pill>{current.category}</Pill>
            {!statusControl && <Pill>{current.status}</Pill>}
            <Pill>{completenessPct}% completeness</Pill>
            <Pill>OSPI</Pill>
          </div>

          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold">Head product:</span> {current.headCode}
            <span className="mx-2">•</span>
            <span className="font-semibold">UUID:</span> {current.uuid}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {statusControl}
          <Link
            href="/products"
            className="rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2 text-sm font-semibold shadow-sm hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30"
          >
            Terug
          </Link>
          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              className="rounded-xl2 bg-brand-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
            >
              Bewerken
            </button>
          ) : (
            <>
              <button
                onClick={discardDraft}
                className="rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2 text-sm font-semibold shadow-sm hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30"
              >
                Annuleren
              </button>
              <button
                onClick={saveDraft}
                disabled={saving}
                className="rounded-xl2 bg-brand-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
              >
                {saving ? 'Opslaan…' : 'Opslaan'}
              </button>
            </>
          )}
        </div>
      </section>

      {saveError && (
        <p role="alert" className="rounded-xl2 bg-rose-50 px-3 py-2 text-sm text-rose-800 dark:bg-rose-500/10 dark:text-rose-200">
          {saveError}
        </p>
      )}

      <OspiCodeBreakdown headCode={current.headCode} exampleFullCode={current.variants?.[0]?.fullCode} />

      {notice}

      <div className="surface overflow-hidden p-2">
        {/* One scrolling row on phones, wrapping on wider screens. */}
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 md:flex-wrap md:overflow-visible md:pb-0">
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setActive(t.key)}
              className={clsx(
                'shrink-0 whitespace-nowrap rounded-xl2 px-3 py-2 text-sm font-semibold',
                active === t.key
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-white/60 text-slate-700 hover:bg-white dark:bg-slate-900/30 dark:text-slate-100'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {live && panels[active] !== undefined && active !== 'variants' && <React.Fragment key={active}>{panels[active]}</React.Fragment>}

      {live && !liveTabs.has(active) && panels[active] === undefined && (
        <div className="surface p-6 text-sm text-slate-600 dark:text-slate-300">
          Dit onderdeel wordt in een volgende fase aan OSPI gekoppeld.
        </div>
      )}

      {active === 'overview' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Section title={live ? 'Beschrijving' : 'Description (NL)'}>
            {editing ? (
              <textarea
                value={draft?.descriptions?.nl ?? current.descriptions.nl}
                onChange={e =>
                  setDraft((d: any) => ({
                    ...(d || {}),
                    descriptions: { ...(d?.descriptions || current.descriptions), nl: e.target.value },
                  }))
                }
                className="min-h-[160px] w-full rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2 text-sm outline-none focus:border-brand-300 focus:bg-white dark:border-slate-800/70 dark:bg-slate-900/30"
              />
            ) : (
              current.descriptions.nl || (live ? <span className="text-slate-400">Geen beschrijving.</span> : null)
            )}
          </Section>
          {!live && (
          <Section title="Description (EN)">
            {editing ? (
              <textarea
                value={draft?.descriptions?.en ?? current.descriptions.en}
                onChange={e =>
                  setDraft((d: any) => ({
                    ...(d || {}),
                    descriptions: { ...(d?.descriptions || current.descriptions), en: e.target.value },
                  }))
                }
                className="min-h-[160px] w-full rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2 text-sm outline-none focus:border-brand-300 focus:bg-white dark:border-slate-800/70 dark:bg-slate-900/30"
              />
            ) : (
              current.descriptions.en
            )}
          </Section>
          )}
          <Section title="Health">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-300">Completeness</span>
                <span className="font-semibold">{completenessPct}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-200/80 dark:bg-slate-800/80">
                <div className="h-2 rounded-full bg-brand-600" style={{ width: `${completenessPct}%` }} />
              </div>

              {!live && (<>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-300">DPP readiness</span>
                <span className="font-semibold">{dppPct}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-200/80 dark:bg-slate-800/80">
                <div className="h-2 rounded-full bg-brand-600" style={{ width: `${dppPct}%` }} />
              </div>
              <p className="pt-2 text-xs text-slate-500 dark:text-slate-400">
                {data.dpp.required ? 'DPP required for this category.' : 'DPP not required (configurable rule in MVP).'}
              </p>
              </>)}
              {live && (
                <p className="pt-2 text-xs text-slate-500 dark:text-slate-400">
                  {data.issues === 0 ? 'Alle verplichte attributen van de categorie zijn ingevuld.' : `${data.issues} verplichte attributen ontbreken of zijn verouderd.`}
                </p>
              )}
            </div>
          </Section>
        </div>
      )}

      {active === 'attributes' && !(live && panels.attributes !== undefined) && (
        <div className="surface overflow-hidden">
          <div className="border-b border-slate-200/70 px-4 py-3 text-sm text-slate-600 dark:border-slate-800/70 dark:text-slate-300">
            {live
              ? `Attributen die OSPI-categorie ${data.category} vraagt, met de waarden van dit product. Een streepje betekent nog niet ingevuld.`
              : 'In MVP zijn dit statische voorbeeld-attributen (Akeneo-achtige groups). Later voeg je inline editing + rules toe.'}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900/40 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Group</th>
                  <th className="px-4 py-3">Attribute</th>
                  <th className="px-4 py-3">Value</th>
                  <th className="px-4 py-3">Required</th>
                </tr>
              </thead>
              <tbody>
                {data.attributes.map((a, i) => (
                  <tr
                    key={`${a.group}-${a.key}-${i}`}
                    className="border-t border-slate-200/70 bg-white/70 hover:bg-slate-50/80 dark:border-slate-800/70 dark:bg-slate-950/10 dark:hover:bg-slate-900/40"
                  >
                    <td className="px-4 py-3 font-semibold">{a.group}</td>
                    <td className="px-4 py-3">{a.key}</td>
                    <td className="px-4 py-3">{a.value}</td>
                    <td className="px-4 py-3">
                      {a.required ? (
                        <span className="rounded-xl2 bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
                          Yes
                        </span>
                      ) : (
                        <span className="text-slate-500 dark:text-slate-400">No</span>
                      )}
                    </td>
                  </tr>
                ))}
                {data.attributes.length === 0 && (
                  <tr className="border-t border-slate-200/70 dark:border-slate-800/70">
                    <td colSpan={4} className="px-4 py-6 text-center text-slate-500 dark:text-slate-400">
                      {live
                        ? 'Deze OSPI-categorie vraagt (nog) geen attributen, en dit product heeft geen attribuutwaarden.'
                        : 'Geen attributen.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!live && active === 'media' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Section title="Media">
            <ul className="space-y-2">
              {data.media.map(m => (
                <li key={m.id} className="flex items-center justify-between rounded-xl2 border border-slate-200/70 bg-white/60 px-3 py-2 dark:border-slate-800/70 dark:bg-slate-900/30">
                  <span className="font-semibold">{m.label}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{m.kind}</span>
                </li>
              ))}
            </ul>
          </Section>
          <Section title="Branding">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              In ProductDB (blauwe dashboard) toon je branding-informatie die via OSPI beschikbaar is (company-level + product overrides).
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Pill>Company theme</Pill>
              <Pill>Product overrides</Pill>
              <Pill>Accessible media</Pill>
            </div>
          </Section>
        </div>
      )}

      {active === 'documents' && !(live && panels.documents !== undefined) && (
        <div className="surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900/40 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Lang</th>
                  <th className="px-4 py-3">Updated</th>
                </tr>
              </thead>
              <tbody>
                {data.documents.map(d => (
                  <tr key={d.id} className="border-t border-slate-200/70 bg-white/70 hover:bg-slate-50/80 dark:border-slate-800/70 dark:bg-slate-950/10 dark:hover:bg-slate-900/40">
                    <td className="px-4 py-3 font-semibold">{d.type}</td>
                    <td className="px-4 py-3">
                      {live ? (
                        <a href={`/api/documents/${d.id}/content`} className="hover:underline">
                          {d.title}
                        </a>
                      ) : (
                        d.title
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Pill>{d.language}</Pill>
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{d.updatedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!live && active === 'compliance' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Section title="DPP readiness">
            <div className="flex items-center justify-between">
              <span className="text-slate-600 dark:text-slate-300">Completeness</span>
              <span className="font-semibold">{dppPct}%</span>
            </div>
            <div className="mt-2 h-2 w-full rounded-full bg-slate-200/80 dark:bg-slate-800/80">
              <div className="h-2 rounded-full bg-brand-600" style={{ width: `${dppPct}%` }} />
            </div>
            {data.dpp.missingFields.length > 0 ? (
              <div className="mt-3">
                <p className="text-xs font-semibold text-rose-700 dark:text-rose-200">Missing fields</p>
                <ul className="mt-2 list-disc pl-5 text-sm text-slate-700 dark:text-slate-200">
                  {data.dpp.missingFields.map(f => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">No missing fields detected in this MVP dataset.</p>
            )}
          </Section>
          <Section title="Policy & audit">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              In MVP toon je compliance status + bewijsstukken. Later voeg je workflows toe: review, third‑party verification en automatische checks per categorie.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Pill>ISO27001-friendly audit</Pill>
              <Pill>Per-category rules</Pill>
              <Pill>Evidence docs</Pill>
            </div>
          </Section>
        </div>
      )}

      {!live && active === 'certificates' && (
        <div className="surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900/40 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Label</th>
                  <th className="px-4 py-3">Issuer</th>
                  <th className="px-4 py-3">Valid</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.certificates.map(c => (
                  <tr key={c.id} className="border-t border-slate-200/70 bg-white/70 hover:bg-slate-50/80 dark:border-slate-800/70 dark:bg-slate-950/10 dark:hover:bg-slate-900/40">
                    <td className="px-4 py-3 font-semibold">{c.label}</td>
                    <td className="px-4 py-3">{c.issuer}</td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                      {c.validFrom} → {c.validTo}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={clsx(
                          'rounded-xl2 px-2.5 py-1 text-xs font-semibold',
                          c.status === 'Valid'
                            ? 'bg-brand-100 text-brand-700 dark:bg-slate-900/60 dark:text-brand-200'
                            : c.status === 'Expiring'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/10 dark:text-amber-200'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-500/10 dark:text-rose-200'
                        )}
                      >
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {active === 'variants' && (
        <div className="surface overflow-hidden">
          <div className="border-b border-slate-200/70 px-4 py-3 text-sm text-slate-600 dark:border-slate-800/70 dark:text-slate-300">
            {live
              ? `Varianten van dit product (${current.variants.length}). Hieronder voeg je varianten, batches en serienummers toe; grote aantallen gaan best via de API.`
              : 'Variants/series/batches live under this head product. In MVP these are mock records. Creation is API-only to avoid importing millions of instances.'}
          </div>
          {!(live && current.variants.length === 0) && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900/40 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Full OSPI code</th>
                  <th className="px-4 py-3">Variant/Series</th>
                  <th className="px-4 py-3">Version</th>
                  <th className="px-4 py-3">Checksum</th>
                  <th className="px-4 py-3">Created</th>
                </tr>
              </thead>
              <tbody>
                {current.variants.map(v => (
                  <tr
                    key={v.id}
                    className="border-t border-slate-200/70 bg-white/70 hover:bg-slate-50/80 dark:border-slate-800/70 dark:bg-slate-950/10 dark:hover:bg-slate-900/40"
                  >
                    <td className="px-4 py-3 font-semibold">
                      {live ? (
                        <Link href={`/products/${v.id}`} className="inline-flex max-w-[520px] truncate hover:underline">
                          {v.fullCode}
                        </Link>
                      ) : (
                        <span className="inline-flex max-w-[520px] truncate">{v.fullCode}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">{v.variantOrSeries}</td>
                    <td className="px-4 py-3">v{v.version}</td>
                    <td className="px-4 py-3">{v.checksum}</td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{v.createdAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
          <div className="border-t border-slate-200/70 px-4 py-3 text-xs text-slate-500 dark:border-slate-800/70 dark:text-slate-400">
            API: POST /api/v1/products/{current.id}/variants
          </div>
        </div>
      )}

      {live && active === 'variants' && panels.variants}

      {!live && active === 'distribution' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Section title="Partners (read-only MVP)">
            <ul className="space-y-2">
              {data.distribution.partners.map(p => (
                <li key={p.name} className="rounded-xl2 border border-slate-200/70 bg-white/60 p-3 dark:border-slate-800/70 dark:bg-slate-900/30">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{p.name}</span>
                    <Pill>{p.role}</Pill>
                  </div>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Shared fields</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {p.sharedFields.map(f => (
                      <Pill key={f}>{f}</Pill>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </Section>
          <Section title="Notes">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              In MVP is dit read-only. Post‑MVP komt hier een permissie-matrix per partner (publiek/partner/contract) en ‘request access’ flows.
            </p>
          </Section>
        </div>
      )}

      {!live && active === 'audit' && (
        <div className="surface">
          <ol className="space-y-3">
            {data.audit.map(a => (
              <li key={a.id} className="rounded-xl2 border border-slate-200/70 bg-white/60 p-3 dark:border-slate-800/70 dark:bg-slate-900/30">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">{a.action}</p>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{a.at}</span>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{a.actor}</p>
                {a.detail && <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">{a.detail}</p>}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
