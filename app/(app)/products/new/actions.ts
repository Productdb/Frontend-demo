'use server'

import { redirect } from 'next/navigation'
import { OspiError } from '@/lib/ospi/client'
import { ospi } from '@/lib/ospi/server'
import type { ProductView } from '@/lib/ospi/types'

export type CreateState = { error?: string; field?: string | null }

export async function createProduct(_prev: CreateState, form: FormData): Promise<CreateState> {
  const str = (k: string) => {
    const v = form.get(k)
    return typeof v === 'string' && v.trim() !== '' ? v.trim() : null
  }
  const name = str('name')
  const categoryCode = str('categoryCode')
  if (!name) return { error: 'Geef het product een naam.', field: 'name' }
  if (!categoryCode) return { error: 'Kies een OSPI-categorie.', field: 'categoryCode' }

  let created: ProductView
  try {
    created = await ospi<ProductView>('/api/v1/products', {
      method: 'POST',
      // One key per form: a double submit or a retry never registers the product twice.
      idempotencyKey: str('idempotencyKey') ?? undefined,
      body: {
        name,
        categoryCode,
        companyCode: str('companyCode'),
        companyProductId: str('companyProductId')?.toUpperCase() ?? null,
        description: str('description'),
      },
    })
  } catch (e) {
    if (e instanceof OspiError) return { error: e.message, field: e.field }
    throw e
  }
  // Straight on to what the product still needs: its category's attributes, then the DPP.
  redirect(`/products/${created.id}?tab=attributes&new=1`)
}
