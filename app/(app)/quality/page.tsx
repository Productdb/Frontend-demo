import Link from 'next/link'
import { KpiCard } from '@/components/cards/KpiCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge, Card, cellCls, Notice, rowCls, Table } from '@/components/ui/kit'
import { QualityBreakdown } from '@/components/widgets/QualityBreakdown'
import { categoryName } from '@/lib/ospi/format'
import { ospi, softly } from '@/lib/ospi/server'
import type { Completeness, ProductAttributes, ProductPage, ProductView } from '@/lib/ospi/types'

// OSPI has no completeness report across products yet, so the page reads the newest products
// one by one. Capped to stay well within the rate limit (1200 requests/minute per company).
const SAMPLE = 100
const BATCH = 10

async function completenessOf(products: ProductView[]) {
  const out: Array<{ p: ProductView; c: Completeness | null }> = []
  for (let i = 0; i < products.length; i += BATCH) {
    const batch = products.slice(i, i + BATCH)
    const res = await Promise.all(
      batch.map(p =>
        softly(
          ospi<ProductAttributes>(`/api/v1/products/${p.id}/attributes`).then(a => a.completeness),
          null
        )
      )
    )
    batch.forEach((p, j) => out.push({ p, c: res[j] }))
  }
  return out
}

export default async function QualityPage() {
  const page = await ospi<ProductPage>('/api/v1/products', { query: { pageSize: SAMPLE, sort: '-createdAt' } })
  const rows = (await completenessOf(page.data)).filter((r): r is { p: ProductView; c: Completeness } => r.c !== null)

  const n = rows.length
  const avg = n ? rows.reduce((s, r) => s + r.c.percent, 0) / n : 0
  const complete = rows.filter(r => r.c.percent >= 100).length
  const withOutdated = rows.filter(r => r.c.outdated.length > 0).length
  const missingTotal = rows.reduce((s, r) => s + r.c.missingRequired.length, 0)

  const missingCounts = new Map<string, number>()
  for (const r of rows) for (const a of r.c.missingRequired) missingCounts.set(a, (missingCounts.get(a) ?? 0) + 1)
  const topMissing = [...missingCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10)

  const byCategory = new Map<string, { label: string; sum: number; count: number }>()
  for (const r of rows) {
    const e = byCategory.get(r.p.categoryCode) ?? { label: categoryName(r.p), sum: 0, count: 0 }
    e.sum += r.c.percent
    e.count++
    byCategory.set(r.p.categoryCode, e)
  }
  const categories = [...byCategory.values()]
    .map(e => ({ label: `${e.label} (${e.count})`, value: e.sum / e.count / 100 }))
    .sort((a, b) => a.value - b.value)
    .slice(0, 8)

  const worst = rows
    .filter(r => r.c.percent < 100 || r.c.outdated.length > 0)
    .sort((a, b) => a.c.percent - b.c.percent)
    .slice(0, 15)

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Datakwaliteit" title="Quality center" subtitle="Completeness volgens de verplichte attributen van elke OSPI-categorie." />

      {page.meta.total > SAMPLE && (
        <Notice tone="info">
          Gebaseerd op je {SAMPLE} nieuwste producten (van {page.meta.total}). Een overzicht over alle producten vraagt een rapport-endpoint in OSPI.
        </Notice>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Completeness" value={`${Math.round(avg)}%`} delta="gemiddeld" tone={avg >= 80 ? 'info' : avg >= 60 ? 'warn' : 'crit'} />
        <KpiCard label="Volledig" value={`${complete} / ${n}`} delta="alle verplichte attributen" />
        <KpiCard label="Ontbrekend" value={String(missingTotal)} delta="verplichte waarden" tone={missingTotal ? 'warn' : 'default'} />
        <KpiCard label="Verouderd" value={String(withOutdated)} delta="producten" tone={withOutdated ? 'warn' : 'default'} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Meest ontbrekende attributen">
          <Table head={['Attribuut', 'Ontbreekt bij']} empty={topMissing.length === 0 && 'Geen ontbrekende verplichte attributen.'}>
            {topMissing.map(([code, count]) => (
              <tr key={code} className={rowCls}>
                <td className={cellCls}>
                  <code className="text-xs">{code}</code>
                </td>
                <td className={cellCls}>
                  {count} product{count === 1 ? '' : 'en'}
                </td>
              </tr>
            ))}
          </Table>
        </Card>
        {categories.length > 0 ? (
          <QualityBreakdown items={categories} />
        ) : (
          <Card title="Per categorie">
            <p className="text-sm text-slate-500">Nog geen producten.</p>
          </Card>
        )}
      </div>

      <Card title="Werk aan de winkel" subtitle="Producten met de laagste completeness of met verouderde waarden.">
        <Table head={['Product', 'Categorie', 'Completeness', 'Ontbreekt', 'Verouderd']} empty={worst.length === 0 && 'Alles is volledig. Mooi zo!'}>
          {worst.map(({ p, c }) => (
            <tr key={p.id} className={rowCls}>
              <td className={cellCls}>
                <Link href={`/products/${p.id}`} className="font-semibold hover:underline">
                  {p.name}
                </Link>
                <p className="font-mono text-xs text-slate-500">{p.ospiId}</p>
              </td>
              <td className={cellCls}>{categoryName(p)}</td>
              <td className={cellCls}>
                <Badge tone={c.percent >= 80 ? 'good' : c.percent >= 60 ? 'warn' : 'crit'}>{c.percent}%</Badge>
              </td>
              <td className={`${cellCls} max-w-[280px] text-xs`}>{c.missingRequired.join(', ') || '—'}</td>
              <td className={`${cellCls} max-w-[200px] text-xs`}>{c.outdated.join(', ') || '—'}</td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  )
}
