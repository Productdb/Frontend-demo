'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { inputCls, Notice, primaryBtn } from '@/components/ui/kit'
import { DOCUMENT_KINDS } from '@/lib/ospi/types'
import { kindLabel } from '@/lib/ospi/format'
import { uploadDocument, type UploadState } from './actions'

/**
 * Upload a document to OSPI. On a product page the product is fixed (`productCode`), and the
 * kinds, accepted files and default audience can be narrowed (e.g. images for Content).
 */
export function UploadForm({
  productCode,
  kinds = DOCUMENT_KINDS,
  defaultKind = 'DATASHEET',
  defaultAudience = 'RESTRICTED',
  accept = '.pdf,.png,.jpg,.jpeg,.webp,.docx,.xlsx,.txt,.csv',
  hint = 'PDF, PNG, JPEG, WebP, DOCX, XLSX, TXT of CSV, tot 25 MB.',
}: {
  productCode?: string
  kinds?: readonly string[]
  defaultKind?: string
  defaultAudience?: 'RESTRICTED' | 'PUBLIC'
  accept?: string
  hint?: string
} = {}) {
  const [state, action, pending] = React.useActionState<UploadState, FormData>(uploadDocument, null)
  const ref = React.useRef<HTMLFormElement>(null)
  const router = useRouter()
  React.useEffect(() => {
    if (state?.ok) {
      ref.current?.reset()
      if (productCode) router.refresh()
    }
  }, [state, productCode, router])

  return (
    <form ref={ref} action={action} className="space-y-3">
      {state?.ok === false && <Notice tone="error">{state.error}</Notice>}
      {state?.ok && <Notice tone="success">“{state.data.title}” is opgeladen.</Notice>}
      <input
        name="file"
        type="file"
        required
        accept={accept}
        className="block w-full text-sm file:mr-3 file:rounded-xl2 file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-brand-700"
      />
      <div className="grid gap-3 md:grid-cols-2">
        <select name="kind" defaultValue={defaultKind} className={inputCls}>
          {kinds.map(k => (
            <option key={k} value={k}>
              {kindLabel(k)}
            </option>
          ))}
        </select>
        <input name="title" className={inputCls} placeholder="Titel (standaard: bestandsnaam)" />
        <select name="language" defaultValue="nl" className={inputCls}>
          {['nl', 'fr', 'en', 'de'].map(l => (
            <option key={l} value={l}>
              {l.toUpperCase()}
            </option>
          ))}
        </select>
        <select name="audience" defaultValue={defaultAudience} className={inputCls}>
          <option value="RESTRICTED">Afgeschermd (alleen je bedrijf)</option>
          <option value="PUBLIC">Publiek (link in het productpaspoort)</option>
        </select>
        {productCode ? (
          <input type="hidden" name="product" value={productCode} />
        ) : (
          <input name="product" className={`${inputCls} md:col-span-2`} placeholder="Koppelen aan product: OSPI-code (optioneel)" />
        )}
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p>
      <button type="submit" disabled={pending} className={primaryBtn}>
        {pending ? 'Opladen…' : 'Opladen'}
      </button>
    </form>
  )
}
