import Link from 'next/link'
import { KpiCard } from '@/components/cards/KpiCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { ActionButton } from '@/components/ui/ActionButton'
import { Badge, Card, cellCls, Notice, primaryBtn, rowCls, secondaryBtn, Table } from '@/components/ui/kit'
import { categoryName, formatDate } from '@/lib/ospi/format'
import { ospi, ospiOrNull, softly } from '@/lib/ospi/server'
import type { PassportView, PlatformCategory, ProductPage, ProductView } from '@/lib/ospi/types'
import { createPassport, publishPassport } from './actions'

const SAMPLE = 100
const BATCH = 10
const smallPrimary = primaryBtn.replace('py-2', 'py-1.5').replace('text-sm', 'text-xs')

type Row = { p: ProductView; passport: PassportView | null; required: boolean; deadline: string | null }

function passportState(pp: PassportView | null) {
  if (!pp) return { label: 'Geen paspoort', tone: 'neutral' as const }
  if (pp.published?.status === 'SUSPENDED') return { label: 'Opgeschort', tone: 'crit' as const }
  if (pp.published && pp.draft) return { label: 'Gepubliceerd + wijzigingen', tone: 'brand' as const }
  if (pp.published) return { label: 'Gepubliceerd', tone: 'good' as const }
  return { label: 'Concept', tone: 'warn' as const }
}

export default async function CompliancePage() {
  const [page, categories] = await Promise.all([
    ospi<ProductPage>('/api/v1/products', { query: { pageSize: SAMPLE, sort: '-createdAt' } }),
    softly(ospi<PlatformCategory[]>('/api/v1/taxonomy/categories'), [] as PlatformCategory[]),
  ])
  const cat = new Map(
    categories.filter(c => c.ospiCode).map(c => [c.ospiCode as string, c])
  )

  const rows: Row[] = []
  for (let i = 0; i < page.data.length; i += BATCH) {
    const batch = page.data.slice(i, i + BATCH)
    const pps = await Promise.all(batch.map(p => softly(ospiOrNull<PassportView>(`/api/v1/products/${p.id}/passport`), null)))
    batch.forEach((p, j) => {
      const c = cat.get(p.categoryCode)
      rows.push({ p, passport: pps[j], required: !!c?.dppRequired, deadline: c?.dppDeadline ?? null })
    })
  }

  const required = rows.filter(r => r.required)
  const requiredMissing = required.filter(r => !r.passport?.published)
  const published = rows.filter(r => r.passport?.published && r.passport.published.status !== 'SUSPENDED')
  const ready = rows.filter(r => r.passport?.draft && r.passport.validation?.publishable)

  // Required first, then the ones without a published passport.
  const sorted = [...rows].sort(
    (a, b) => Number(b.required) - Number(a.required) || Number(!!a.passport?.published) - Number(!!b.passport?.published)
  )

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="EU-gereedheid" title="Compliance & DPP" subtitle="Digitale productpaspoorten per product, met de DPP-plicht van hun OSPI-categorie." />

      {page.meta.total > SAMPLE && <Notice>Gebaseerd op je {SAMPLE} nieuwste producten (van {page.meta.total}).</Notice>}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="DPP verplicht" value={String(required.length)} delta="volgens categorie" tone="info" />
        <KpiCard label="Verplicht, niet gepubliceerd" value={String(requiredMissing.length)} delta="actie nodig" tone={requiredMissing.length ? 'crit' : 'default'} />
        <KpiCard label="Gepubliceerd" value={`${published.length} / ${rows.length}`} delta="paspoorten" />
        <KpiCard label="Klaar om te publiceren" value={String(ready.length)} delta="concepten zonder fouten" tone={ready.length ? 'warn' : 'default'} />
      </div>

      <Card title="Paspoorten" subtitle="Volledig is niet hetzelfde als conform: OSPI controleert het profiel, geen wettelijke conformiteit.">
        <Table head={['Product', 'DPP-plicht', 'Paspoort', 'Volledigheid', 'Problemen', '']} empty={rows.length === 0 && 'Nog geen producten.'}>
          {sorted.map(({ p, passport, required, deadline }) => {
            const st = passportState(passport)
            const v = passport?.validation
            return (
              <tr key={p.id} className={rowCls}>
                <td className={cellCls}>
                  <Link href={`/products/${p.id}`} className="font-semibold hover:underline">
                    {p.name}
                  </Link>
                  <p className="text-xs text-slate-500">{categoryName(p)}</p>
                </td>
                <td className={cellCls}>
                  {required ? <Badge tone="warn">Verplicht{deadline ? ` vanaf ${formatDate(deadline).split(',')[0]}` : ''}</Badge> : <span className="text-xs text-slate-500">Niet verplicht</span>}
                </td>
                <td className={cellCls}>
                  <Badge tone={st.tone}>{st.label}</Badge>
                  {passport?.published && (
                    <a href={passport.publicUrl} target="_blank" rel="noreferrer" className="mt-1 block text-xs text-brand-700 hover:underline dark:text-brand-200">
                      Publieke pagina
                    </a>
                  )}
                </td>
                <td className={cellCls}>
                  {v ? (
                    <span className="text-sm">
                      {v.completeness.percent}%
                      <span className="ml-1 text-xs text-slate-500">
                        (verplicht {v.completeness.requiredFilled}/{v.completeness.requiredTotal})
                      </span>
                    </span>
                  ) : (
                    '—'
                  )}
                </td>
                <td className={`${cellCls} max-w-[280px]`}>
                  {v && v.errors.length > 0 ? (
                    <details>
                      <summary className="cursor-pointer text-xs font-semibold text-rose-700 dark:text-rose-300">{v.errors.length} fout(en)</summary>
                      <ul className="mt-1 list-disc pl-4 text-xs">
                        {v.errors.slice(0, 8).map(e => (
                          <li key={e.path + e.code}>
                            <code>{e.path}</code>: {e.message}
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : v ? (
                    <span className="text-xs text-slate-500">{v.warnings.length ? `${v.warnings.length} waarschuwing(en)` : 'Geen'}</span>
                  ) : (
                    '—'
                  )}
                </td>
                <td className={cellCls}>
                  {!passport && (
                    <ActionButton action={createPassport.bind(null, p.id)} className={secondaryBtn}>
                      Paspoort aanmaken
                    </ActionButton>
                  )}
                  {passport && (
                    <Link href={`/compliance/${p.id}`} className={`${secondaryBtn} mr-2 inline-block`}>
                      {passport.draft || !passport.published ? 'Invullen' : 'Bekijken'}
                    </Link>
                  )}
                  {passport?.draft && v?.publishable && (
                    <ActionButton action={publishPassport.bind(null, p.id)} className={smallPrimary} confirm={`Paspoort van "${p.name}" publiceren? De publieke link toont dan deze versie.`}>
                      Publiceren
                    </ActionButton>
                  )}
                </td>
              </tr>
            )
          })}
        </Table>
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          Klik op &ldquo;Invullen&rdquo; om de gegevens van een paspoort te bewerken. Een import of de OSPI API kan het ook.
        </p>
      </Card>
    </div>
  )
}
