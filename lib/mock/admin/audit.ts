export type AdminAuditEvent = {
  id: string
  when: string
  tenantName: string
  actor: string
  action: string
  target: string
  severity: 'info' | 'warning' | 'critical'
}

export const adminAuditEvents: AdminAuditEvent[] = [
  {
    id: 'aud_001',
    when: '2025-12-31 10:12',
    tenantName: 'Fabrikant Demo NV',
		actor: 'steward@fabrikant.demo',
    action: 'Product updated',
    target: 'OSPI-FA...-...',
    severity: 'info',
  },
  {
    id: 'aud_002',
    when: '2025-12-31 09:41',
    tenantName: 'Groothandel Demo BV',
    actor: 'it@groothandel.demo',
    action: 'API key created',
    target: 'key_***',
    severity: 'warning',
  },
  {
    id: 'aud_003',
    when: '2025-12-30 18:05',
    tenantName: 'Retailer Demo',
    actor: 'admin@productdb.io',
    action: 'User locked',
    target: 'usr_009',
    severity: 'critical',
  },
]
