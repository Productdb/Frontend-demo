import { notFound } from 'next/navigation'
import { ProductDetailView } from '@/components/products/ProductDetailView'
import { ospi, ospiOrNull, softly } from '@/lib/ospi/server'
import { toProductDetail } from '@/lib/ospi/productDetail'
import type { CategoryRequirement, DocumentPage, ProductAttributes, ProductView } from '@/lib/ospi/types'
import { saveProduct } from './actions'

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  // OSPI takes the product id or its OSPI code here.
  const product = await ospiOrNull<ProductView>(`/api/v1/products/${encodeURIComponent(id)}`)
  if (!product) return notFound()

  const [attrs, variants, docs, template] = await Promise.all([
    softly<ProductAttributes | null>(ospi(`/api/v1/products/${product.id}/attributes`), null),
    softly<ProductView[]>(ospi(`/api/v1/products/${product.id}/variants`), []),
    softly<DocumentPage | null>(ospi(`/api/v1/documents`, { query: { productId: product.id, pageSize: 100 } }), null),
    // The attributes the product's OSPI category (and its ancestors) asks for: the table's rows.
    softly<CategoryRequirement[]>(ospi(`/api/v1/taxonomy/templates/${encodeURIComponent(product.categoryCode)}`), []),
  ])

  return <ProductDetailView data={toProductDetail(product, attrs, variants, docs?.data ?? [], template)} onSave={saveProduct} />
}
