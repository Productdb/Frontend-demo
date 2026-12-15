'use server'

import { revalidatePath } from 'next/cache'
import { attempt, type ActionResult } from '@/lib/ospi/actions'
import { ospi } from '@/lib/ospi/server'
import type { ItemMaintenanceView, ItemOwnerView, PageDetails, RelationshipView } from '@/lib/ospi/types'

const done = (id: string) => revalidatePath(`/products/${id}`)

/** PUT /products/{id}/page-details: everything the public passport page shows beyond the passport. */
export async function savePageDetails(id: string, input: Omit<PageDetails, 'productId' | 'updatedAt'>): Promise<ActionResult<PageDetails>> {
  const res = await attempt(() => ospi<PageDetails>(`/api/v1/products/${encodeURIComponent(id)}/page-details`, { method: 'PUT', body: input }))
  if (res.ok) done(id)
  return res
}

/** PUT /products/{id}/image-order: the first public image is the main image of the page. */
export async function saveImageOrder(id: string, documentIds: string[]): Promise<ActionResult<null>> {
  const res = await attempt(() => ospi(`/api/v1/products/${encodeURIComponent(id)}/image-order`, { method: 'PUT', body: { documentIds } }))
  if (res.ok) done(id)
  return res.ok ? { ok: true, data: null } : res
}

export type LinkInput = {
  type: string
  target: string
  quantity?: number | null
  serviceLifeMonths?: number | null
  partGroup?: string | null
  unit?: string | null
  note?: string | null
  visibility: 'PUBLIC' | 'PRIVATE'
}

export async function addLink(id: string, input: LinkInput): Promise<ActionResult<RelationshipView>> {
  const res = await attempt(() => ospi<RelationshipView>(`/api/v1/products/${encodeURIComponent(id)}/relationships`, { method: 'POST', body: input }))
  if (res.ok) done(id)
  return res
}

export async function removeLink(id: string, relationshipId: string): Promise<ActionResult<null>> {
  const res = await attempt(() => ospi(`/api/v1/products/${encodeURIComponent(id)}/relationships/${relationshipId}`, { method: 'DELETE' }))
  if (res.ok) done(id)
  return res.ok ? { ok: true, data: null } : res
}

export type ItemRecords = { owners: ItemOwnerView[]; maintenance: ItemMaintenanceView[] }

/** Owners and maintenance of one item (serial), as the producer or a connected company sees them. */
export async function loadItem(productCode: string, serial: string): Promise<ActionResult<ItemRecords>> {
  const query = { productCode, serial }
  return attempt(async () => {
    const [owners, maintenance] = await Promise.all([
      ospi<ItemOwnerView[]>('/api/v1/item-owners', { query }),
      ospi<ItemMaintenanceView[]>('/api/v1/item-maintenance', { query }),
    ])
    return { owners, maintenance }
  })
}

export async function addOwner(input: {
  productCode: string
  serial: string
  ownerName: string
  contactName?: string | null
  since?: string | null
  verified: boolean
}): Promise<ActionResult<ItemOwnerView>> {
  return attempt(() => ospi<ItemOwnerView>('/api/v1/item-owners', { method: 'POST', body: { ...input, since: input.since || undefined } }))
}

export async function removeOwner(ownerId: string): Promise<ActionResult<null>> {
  const res = await attempt(() => ospi(`/api/v1/item-owners/${ownerId}`, { method: 'DELETE' }))
  return res.ok ? { ok: true, data: null } : res
}

export type MaintenanceInput = {
  kind: string
  status: 'PLANNED' | 'DONE'
  title: string
  description?: string | null
  performedOn?: string | null
  plannedOn?: string | null
  nextDueOn?: string | null
  technicianName?: string | null
  priority: string
}

export async function addMaintenance(productCode: string, serial: string, input: MaintenanceInput): Promise<ActionResult<ItemMaintenanceView>> {
  const clean = Object.fromEntries(Object.entries(input).map(([k, v]) => [k, v === '' ? undefined : v]))
  return attempt(() => ospi<ItemMaintenanceView>('/api/v1/item-maintenance', { method: 'POST', body: { ...clean, productCode, serial } }))
}

/** Mark a planned job as done today (keeps its other fields). */
export async function completeMaintenance(m: ItemMaintenanceView): Promise<ActionResult<ItemMaintenanceView>> {
  const today = new Date().toISOString().slice(0, 10)
  return attempt(() =>
    ospi<ItemMaintenanceView>(`/api/v1/item-maintenance/${m.id}`, {
      method: 'PATCH',
      body: {
        kind: m.kind,
        status: 'DONE',
        title: m.title,
        description: m.description ?? undefined,
        performedOn: today,
        plannedOn: m.plannedOn ?? undefined,
        nextDueOn: m.nextDueOn ?? undefined,
        technicianName: m.technicianName ?? undefined,
        priority: m.priority,
      },
    })
  )
}

export async function removeMaintenance(maintenanceId: string): Promise<ActionResult<null>> {
  const res = await attempt(() => ospi(`/api/v1/item-maintenance/${maintenanceId}`, { method: 'DELETE' }))
  return res.ok ? { ok: true, data: null } : res
}
