import { notFound } from 'next/navigation'
import { ProductDetailView } from '@/components/products/ProductDetailView'
import { ospi, ospiOrNull, softly } from '@/lib/ospi/server'
import { toProductDetail } from '@/lib/ospi/productDetail'
import type { ProductAttributes, ProductView } from '@/lib/ospi/types'
import { saveProduct } from './actions'

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  // OSPI takes the product id or its OSPI code here.
  const product = await ospiOrNull<ProductView>(`/api/v1/products/${encodeURIComponent(id)}`)
  if (!product) return notFound()

  const [attrs, variants] = await Promise.all([
    softly<ProductAttributes | null>(ospi(`/api/v1/products/${product.id}/attributes`), null),
    softly<ProductView[]>(ospi(`/api/v1/products/${product.id}/variants`), []),
  ])

  return <ProductDetailView data={toProductDetail(product, attrs, variants)} onSave={saveProduct} />
}
