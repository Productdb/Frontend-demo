'use server'

import { revalidatePath } from 'next/cache'
import { attempt, type ActionResult } from '@/lib/ospi/actions'
import { ospi } from '@/lib/ospi/server'
import type { CalculationInputs, CalculationView, CompositionLine, CompositionView, EmissionFactorSource, InputsView, RevisionView } from '@/lib/ospi/types'

const p = (id: string) => `/api/v1/products/${encodeURIComponent(id)}`
const done = (id: string) => revalidatePath(`/products/${id}`)

/** A new draft revision; it starts with the current revision's composition. */
export async function startRevision(id: string, label: string | null): Promise<ActionResult<RevisionView>> {
  const res = await attempt(() => ospi<RevisionView>(`${p(id)}/revisions`, { method: 'POST', body: { label, changeReason: 'Samenstelling aangepast' } }))
  if (res.ok) done(id)
  return res
}

export async function saveComposition(id: string, revisionId: string, lines: CompositionLine[]): Promise<ActionResult<CompositionView>> {
  const res = await attempt(() => ospi<CompositionView>(`${p(id)}/revisions/${revisionId}/composition`, { method: 'PUT', body: { lines } }))
  if (res.ok) done(id)
  return res
}

export async function publishRevision(id: string, revisionId: string): Promise<ActionResult<RevisionView>> {
  const res = await attempt(() => ospi<RevisionView>(`${p(id)}/revisions/${revisionId}/publish`, { method: 'POST' }))
  if (res.ok) done(id)
  return res
}

export async function discardRevision(id: string, revisionId: string): Promise<ActionResult<null>> {
  const res = await attempt(() => ospi(`${p(id)}/revisions/${revisionId}`, { method: 'DELETE' }))
  if (res.ok) done(id)
  return res.ok ? { ok: true, data: null } : res
}

export async function saveInputs(id: string, inputs: CalculationInputs): Promise<ActionResult<InputsView>> {
  const res = await attempt(() => ospi<InputsView>(`${p(id)}/calculation-inputs`, { method: 'PUT', body: inputs }))
  if (res.ok) done(id)
  return res
}

export async function calculate(id: string): Promise<ActionResult<CalculationView>> {
  const res = await attempt(() => ospi<CalculationView>(`${p(id)}/calculations`, { method: 'POST', body: {} }))
  if (res.ok) done(id)
  return res
}

export async function publishCalculation(id: string, calc: string): Promise<ActionResult<CalculationView>> {
  const res = await attempt(() => ospi<CalculationView>(`${p(id)}/calculations/${calc}/publish`, { method: 'POST' }))
  if (res.ok) done(id)
  return res
}

export async function withdrawCalculation(id: string, calc: string, reason: string): Promise<ActionResult<CalculationView>> {
  const res = await attempt(() => ospi<CalculationView>(`${p(id)}/calculations/${calc}/withdraw`, { method: 'POST', body: { reason } }))
  if (res.ok) done(id)
  return res
}

/**
 * An own emission factor (owner decision 2026-12-03: own and free sources first). Goes into the
 * company's own source "Eigen factoren", created on first use.
 */
export async function addOwnFactor(
  id: string,
  factor: { activity: string; name: string; unit: string; value: number; geography?: string | null; referenceYear?: number | null }
): Promise<ActionResult<EmissionFactorSource>> {
  const res = await attempt(async () => {
    const sources = await ospi<EmissionFactorSource[]>('/api/v1/emission-factor-sources')
    const own =
      sources.find(s => s.scope === 'COMPANY' && s.name === 'Eigen factoren') ??
      (await ospi<EmissionFactorSource>('/api/v1/emission-factor-sources', { method: 'POST', body: { name: 'Eigen factoren', notes: 'Ingevoerd in ProductDB' } }))
    return ospi<EmissionFactorSource>(`/api/v1/emission-factor-sources/${own.id}/factors`, { method: 'POST', body: { factors: [factor] } })
  })
  if (res.ok) done(id)
  return res
}
