'use server'

import { revalidatePath } from 'next/cache'
import { OspiError } from '@/lib/ospi/client'
import { ospi } from '@/lib/ospi/server'
import type { ProductView } from '@/lib/ospi/types'

export type SaveResult = { ok: true } | { ok: false; error: string }

/** PATCH /products/{id}: name and description, with the version last read. */
export async function saveProduct(id: string, input: { name: string; description: string; version: number }): Promise<SaveResult> {
  try {
    await ospi<ProductView>(`/api/v1/products/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: { name: input.name.trim(), description: input.description, version: input.version },
    })
  } catch (e) {
    if (e instanceof OspiError) {
      if (e.code === 'VERSION_CONFLICT') {
        return { ok: false, error: 'Iemand anders heeft dit product intussen gewijzigd. Herlaad de pagina en probeer opnieuw.' }
      }
      return { ok: false, error: e.message }
    }
    throw e
  }
  revalidatePath(`/products/${id}`)
  revalidatePath('/products')
  return { ok: true }
}
