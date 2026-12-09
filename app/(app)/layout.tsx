import { AppShell } from '@/components/shell/AppShell'
import { ospi } from '@/lib/ospi/server'
import type { CompanyView, MyMembershipView } from '@/lib/ospi/types'

import type { ReactNode } from 'react'

export default async function AppLayout({ children }: { children: ReactNode }) {
  const [company, memberships] = await Promise.all([
    ospi<CompanyView>('/api/v1/companies/me'),
    ospi<MyMembershipView[]>('/api/v1/auth/memberships'),
  ])

  return (
    <AppShell
      session={{
        company: { id: company.id, name: company.tradeName || company.legalName, businessId: company.businessId },
        companies: memberships
          .filter(m => m.status === 'ACTIVE')
          .map(m => ({ id: m.companyId, name: m.legalName, businessId: m.businessId })),
      }}
    >
      {children}
    </AppShell>
  )
}
