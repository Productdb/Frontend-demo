export type Product = {
  id: string
  ospi: string
  uuid: string
  title: string
  category: string
  completeness: number
  status: 'Concept' | 'Active' | 'Shared' | 'Phased out'
  issues: number
  updatedAt: string
}

export const products: Product[] = Array.from({ length: 36 }).map((_, i) => {
  const n = i + 1
  const comp = Math.max(0.32, Math.min(0.98, 0.45 + (i % 7) * 0.08))
  const issues = comp >= 0.8 ? 0 : comp >= 0.6 ? (i % 3) : (i % 5)
  const status = (i % 4 === 0 ? 'Concept' : i % 4 === 1 ? 'Active' : i % 4 === 2 ? 'Shared' : 'Active') as Product['status']
  return {
    id: `prd_${n}`,
    ospi: `OSPI-PRODDB-ELEC01-${String(10000000 + n).slice(-8)}-0001-00000000-FFF`,
    uuid: `550e8400-e29b-41d4-a716-44665544${String(1000 + n).slice(-4)}`,
    title: `Product ${n} – Industrial Component`,
    category: i % 3 === 0 ? 'ELEC01' : i % 3 === 1 ? 'PUMP02' : 'HVAC10',
    completeness: comp,
    status,
    issues,
    updatedAt: i % 2 === 0 ? 'Vandaag' : 'Gisteren',
  }
})
