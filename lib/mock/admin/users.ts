export type AdminUser = {
  id: string
  name: string
  email: string
  tenantId: string
  tenantName: string
  roles: string[]
  mfa: 'enabled' | 'disabled'
  status: 'active' | 'invited' | 'locked'
  lastLogin: string
}

export const adminUsers: AdminUser[] = [
  {
    id: 'usr_001',
    name: 'Data Steward',
    email: 'steward@fabrikant-demo.com',
    tenantId: 'tnt_001',
    tenantName: 'Fabrikant Demo NV',
    roles: ['data', 'product-editor'],
    mfa: 'enabled',
    status: 'active',
    lastLogin: '2025-12-30 09:12',
  },
  {
    id: 'usr_002',
    name: 'API Integrator',
    email: 'dev@wholesale-demo.com',
    tenantId: 'tnt_002',
    tenantName: 'Groothandel Demo BV',
    roles: ['developer'],
    mfa: 'disabled',
    status: 'active',
    lastLogin: '2025-12-29 18:44',
  },
  {
    id: 'usr_003',
    name: 'Compliance Officer',
    email: 'compliance@retail-demo.com',
    tenantId: 'tnt_003',
    tenantName: 'Retail Demo',
    roles: ['compliance', 'reviewer'],
    mfa: 'enabled',
    status: 'invited',
    lastLogin: '—',
  },
  {
    id: 'usr_004',
    name: 'Support Contact',
    email: 'support@fabrikant-demo.com',
    tenantId: 'tnt_001',
    tenantName: 'Fabrikant Demo NV',
    roles: ['support'],
    mfa: 'disabled',
    status: 'locked',
    lastLogin: '2025-11-21 07:03',
  },
]

export function getAdminUserById(id: string) {
  return adminUsers.find(u => u.id === id)
}
