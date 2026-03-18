import { notFound } from 'next/navigation'
import { ProductDetailView } from '@/components/products/ProductDetailView'
import { getProductDetailById } from '@/lib/mock/productDetail'

export const dynamic = 'force-dynamic'

// Next.js (v15+) may provide `params` as an async value in Server Components.
// See: https://nextjs.org/docs/messages/sync-dynamic-apis
export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const data = getProductDetailById(id)
  if (!data) return notFound()

  return <ProductDetailView data={data} />
}
