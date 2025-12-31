export type AdminTenant = {
  id: string
  name: string
  status: 'active' | 'pending' | 'suspended'
  plan: 'pilot' | 'pro' | 'enterprise'
  users: number
  products: number
  lastActive: string
  createdAt: string
}

export const adminTenants: AdminTenant[] = [
  {
    id: 'tnt_001',
    name: 'Fabrikant Demo NV',
    status: 'active',
    plan: 'pilot',
    users: 8,
    products: 1240,
    lastActive: '2025-12-30',
    createdAt: '2025-11-18',
  },
  {
    id: 'tnt_002',
    name: 'Groothandel Atlas',
    status: 'active',
    plan: 'pro',
    users: 22,
    products: 8830,
    lastActive: '2025-12-31',
    createdAt: '2025-10-06',
  },
  {
    id: 'tnt_003',
    name: 'Retail Pilot BV',
    status: 'pending',
    plan: 'pilot',
    users: 3,
    products: 340,
    lastActive: '2025-12-21',
    createdAt: '2025-12-20',
  },
  {
    id: 'tnt_004',
    name: 'Integrator Studio',
    status: 'active',
    plan: 'enterprise',
    users: 14,
    products: 0,
    lastActive: '2025-12-29',
    createdAt: '2025-09-02',
  },
]

export function getTenantById(id: string) {
  return adminTenants.find(t => t.id === id)
}
