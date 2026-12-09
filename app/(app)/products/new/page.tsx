import { NewProductFlow } from '@/components/products/NewProductFlow'
import { ospi, softly } from '@/lib/ospi/server'
import type { CompanyCodeView, PlatformCategory } from '@/lib/ospi/types'

export default async function NewProductPage() {
  const [codes, categories] = await Promise.all([
    ospi<CompanyCodeView[]>('/api/v1/companies/me/company-codes'),
    softly(ospi<PlatformCategory[]>('/api/v1/taxonomy/categories'), [] as PlatformCategory[]),
  ])

  return (
    <NewProductFlow
      companyCodes={codes.filter(c => c.status === 'ACTIVE').map(c => c.code)}
      categories={categories
        .filter(c => c.ospiCode && (c.status === 'ACTIVE' || c.status === 'DEPRECATED'))
        .map(c => ({ code: c.ospiCode as string, name: c.name, deprecated: c.status === 'DEPRECATED' }))
        .sort((a, b) => a.name.localeCompare(b.name, 'nl'))}
    />
  )
}
