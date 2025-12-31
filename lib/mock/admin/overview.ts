export type AdminOverview = {
  tenants: number
  users: number
  openTickets: number
  securityAlerts: number
  recentTenants: { id: string; name: string; createdAt: string }[]
  recentErrors: { id: string; title: string; detail: string; when: string }[]
  recentSecurity: { id: string; title: string; detail: string; when: string }[]
}

export function getAdminOverview(): AdminOverview {
  return {
    tenants: 42,
    users: 386,
    openTickets: 7,
    securityAlerts: 2,
    recentTenants: [
      { id: 't_acme', name: 'ACME Manufacturing', createdAt: '2025-12-29' },
      { id: 't_globex', name: 'Globex Wholesale', createdAt: '2025-12-28' },
      { id: 't_umb', name: 'Umbrella Retail', createdAt: '2025-12-27' },
    ],
    recentErrors: [
      {
        id: 'e1',
        title: 'Webhook delivery failed',
        detail: 'Tenant t_globex: endpoint returned 502 (demo).',
        when: '2h',
      },
      {
        id: 'e2',
        title: 'High API error rate',
        detail: 'Tenant t_acme: 4xx spikes on /products (demo).',
        when: '6h',
      },
    ],
    recentSecurity: [
      {
        id: 's1',
        title: 'Permission escalation',
        detail: 'User u_17 promoted to Admin within tenant t_umb (demo).',
        when: '1d',
      },
      {
        id: 's2',
        title: 'Unusual API key usage',
        detail: 'Key k_9 used from new ASN (demo).',
        when: '1d',
      },
    ],
  }
}
