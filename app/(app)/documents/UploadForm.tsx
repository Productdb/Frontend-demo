'use client'

import * as React from 'react'
import { inputCls, Notice, primaryBtn } from '@/components/ui/kit'
import { DOCUMENT_KINDS } from '@/lib/ospi/types'
import { kindLabel } from '@/lib/ospi/format'
import { uploadDocument, type UploadState } from './actions'

export function UploadForm() {
  const [state, action, pending] = React.useActionState<UploadState, FormData>(uploadDocument, null)
  const ref = React.useRef<HTMLFormElement>(null)
  React.useEffect(() => {
    if (state?.ok) ref.current?.reset()
  }, [state])

  return (
    <form ref={ref} action={action} className="space-y-3">
      {state?.ok === false && <Notice tone="error">{state.error}</Notice>}
      {state?.ok && <Notice tone="success">“{state.data.title}” is opgeladen.</Notice>}
      <input
        name="file"
        type="file"
        required
        accept=".pdf,.png,.jpg,.jpeg,.webp,.docx,.xlsx,.txt,.csv"
        className="block w-full text-sm file:mr-3 file:rounded-xl2 file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-brand-700"
      />
      <div className="grid gap-3 md:grid-cols-2">
        <select name="kind" defaultValue="DATASHEET" className={inputCls}>
          {DOCUMENT_KINDS.map(k => (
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
        <select name="audience" defaultValue="RESTRICTED" className={inputCls}>
          <option value="RESTRICTED">Afgeschermd (alleen je bedrijf)</option>
          <option value="PUBLIC">Publiek (link in het productpaspoort)</option>
        </select>
        <input name="product" className={`${inputCls} md:col-span-2`} placeholder="Koppelen aan product: OSPI-code (optioneel)" />
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">PDF, PNG, JPEG, WebP, DOCX, XLSX, TXT of CSV, tot 25 MB.</p>
      <button type="submit" disabled={pending} className={primaryBtn}>
        {pending ? 'Opladen…' : 'Opladen'}
      </button>
    </form>
  )
}
