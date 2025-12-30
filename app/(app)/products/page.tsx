import { ProductGrid } from '@/components/products/ProductGrid'
import { products } from '@/lib/mock/products'
import Link from 'next/link'

export default function ProductsPage() {
  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold text-brand-700 dark:text-brand-200">Catalogus</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">Producten</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Akeneo-achtige product grid met filters, bulk acties en completeness.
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

      <ProductGrid items={products} />
    </div>
  )
}
