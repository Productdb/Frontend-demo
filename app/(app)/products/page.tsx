import Link from 'next/link'
import { ProductGrid, type ProductRow } from '@/components/products/ProductGrid'
import { ospi, softly } from '@/lib/ospi/server'
import { categoryName, formatDate, statusLabel } from '@/lib/ospi/format'
import type { ProductAttributes, ProductPage, ProductStatus } from '@/lib/ospi/types'

const PAGE_SIZE = 25
const STATUSES: ProductStatus[] = ['CONCEPT', 'ACTIVE', 'END_OF_LIFE']

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>
}) {
  const sp = await searchParams
  const q = (sp.q || '').trim()
  const status = STATUSES.includes(sp.status as ProductStatus) ? (sp.status as ProductStatus) : undefined
  const page = Math.max(1, Number(sp.page) || 1)

  const result = await ospi<ProductPage>('/api/v1/products', {
    query: { q, status, page, pageSize: PAGE_SIZE, sort: '-createdAt' },
  })

  // Completeness per product (its OSPI category's attribute requirements). One call per row;
  // a failure leaves that row's completeness empty rather than breaking the page.
  const completeness = await Promise.all(
    result.data.map(p =>
      softly(
        ospi<ProductAttributes>(`/api/v1/products/${p.id}/attributes`).then(a => a.completeness),
        null
      )
    )
  )

  const items: ProductRow[] = result.data.map((p, i) => {
    const c = completeness[i]
    return {
      id: p.id,
      ospiId: p.ospiId,
      name: p.name,
      category: categoryName(p),
      completeness: c ? c.percent / 100 : null,
      issues: c ? c.missingRequired.length + c.outdated.length : null,
      status: statusLabel(p.status),
      updatedAt: formatDate(p.updatedAt),
    }
  })

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold text-brand-700 dark:text-brand-200">Catalogus</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">Producten</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Je producten in OSPI, met completeness volgens hun OSPI-categorie.
          </p>
        </div>

        <div className="mt-2 flex gap-2 md:mt-0">
          <Link
            href="/products/new"
            className="inline-flex items-center justify-center rounded-xl2 bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            Nieuw product
          </Link>
        </div>
      </section>

      <ProductGrid
        items={items}
        total={result.meta.total}
        page={result.meta.page}
        pageSize={result.meta.pageSize}
        q={q}
        status={status}
      />
    </div>
  )
}
