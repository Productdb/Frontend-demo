export type Product = {
  id: string
  /**
   * Head product code (prefix + company + category + productId).
   * Variants/series/batches are created via API and live under this head product.
   */
  headCode: string
  uuid: string
  title: string
  category: string
  completeness: number
  status: 'Concept' | 'Active' | 'Shared' | 'Phased out'
  issues: number
  updatedAt: string
  variantCount: number
}

export const products: Product[] = Array.from({ length: 36 }).map((_, i) => {
  const n = i + 1
  const comp = Math.max(0.32, Math.min(0.98, 0.45 + (i % 7) * 0.08))
  const issues = comp >= 0.8 ? 0 : comp >= 0.6 ? (i % 3) : (i % 5)
  const status = (i % 4 === 0 ? 'Concept' : i % 4 === 1 ? 'Active' : i % 4 === 2 ? 'Shared' : 'Active') as Product['status']

  // Demo head product codes (reduced OSPI). The list intentionally does NOT include per-variant codes.
  const company = i % 3 === 0 ? 'ACME' : i % 3 === 1 ? 'NOVA' : 'HELI'
  const cat = i % 3 === 0 ? '123456' : i % 3 === 1 ? '234567' : '345678'
  const prodId = `PROD${String(n).padStart(2, '0')}`
  const headCode = `OSPI-${company}-${cat}-${prodId}`

  return {
    id: `prd_${n}`,
    headCode,
    uuid: `550e8400-e29b-41d4-a716-44665544${String(1000 + n).slice(-4)}`,
    title: `Product ${n} – Industrial Component`,
    category: cat,
    completeness: comp,
    status,
    issues,
    updatedAt: i % 2 === 0 ? 'Vandaag' : 'Gisteren',
    variantCount: 3 + (i % 12),
  }
})
