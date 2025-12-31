export type AdminTicket = {
  id: string
  createdAt: string
  tenantName: string
  requester: string
  category: 'onboarding' | 'data-quality' | 'api' | 'permissions' | 'dpp'
  status: 'open' | 'waiting' | 'resolved'
  title: string
}

export const adminTickets: AdminTicket[] = [
  {
    id: 'tic_001',
    createdAt: '2025-12-31',
    tenantName: 'Retail Demo BV',
    requester: 'it@retaildemo.be',
    category: 'api',
    status: 'open',
    title: 'Webhook deliveries failing (401)'
  },
  {
    id: 'tic_002',
    createdAt: '2025-12-30',
    tenantName: 'Fabrikant Demo NV',
    requester: 'data@fabrikantdemo.be',
    category: 'data-quality',
    status: 'waiting',
    title: 'Completeness dropped after category update'
  },
  {
    id: 'tic_003',
    createdAt: '2025-12-28',
    tenantName: 'Integrator Studio',
    requester: 'dev@integrator.studio',
    category: 'permissions',
    status: 'resolved',
    title: 'Need partner scopes explanation for pricing fields'
  },
]
