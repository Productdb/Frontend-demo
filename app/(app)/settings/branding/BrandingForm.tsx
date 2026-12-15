'use client'

import * as React from 'react'
import { inputCls, Notice, primaryBtn } from '@/components/ui/kit'
import type { BrandingView } from '@/lib/ospi/types'
import { saveBranding, type BrandingState } from './actions'

function Field({ label, hint, children, className }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block space-y-1 ${className ?? ''}`}>
      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-slate-500">{hint}</span>}
    </label>
  )
}

/** Black or white text on a colour, as the passport page picks it. */
function onColor(hex: string) {
  const c = (i: number) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return '#fff'
  return 0.2126 * c(1) + 0.7152 * c(3) + 0.0722 * c(5) > 0.45 ? '#111' : '#fff'
}

export function BrandingForm({ branding, companyName, canEdit }: { branding: BrandingView; companyName: string; canEdit: boolean }) {
  const [state, action, pending] = React.useActionState<BrandingState, FormData>(saveBranding, null)
  const [color, setColor] = React.useState(branding.primaryColor)
  const [header, setHeader] = React.useState(branding.headerStyle)
  const [name, setName] = React.useState(branding.displayName ?? '')
  const [preview, setPreview] = React.useState<string | null>(branding.logoUrl ? `/api/documents/${branding.logoDocumentId}/content` : null)
  const [removeLogo, setRemoveLogo] = React.useState(false)
  const hbg = header === 'DARK' ? '#111827' : header === 'BRAND' ? color : '#ffffff'
  const hfg = header === 'DARK' ? '#fff' : header === 'BRAND' ? onColor(color) : '#111'

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-4">
        {state && (state.ok ? <Notice tone="success">{state.data}</Notice> : <Notice tone="error">{state.error}</Notice>)}
        <fieldset disabled={!canEdit} className="grid gap-3 md:grid-cols-2">
          <input type="hidden" name="logoDocumentId" value={branding.logoDocumentId ?? ''} />
          <Field label="Merknaam op de pagina" hint={`Leeg: ${companyName}`}>
            <input name="displayName" className={inputCls} value={name} maxLength={120} onChange={e => setName(e.target.value)} />
          </Field>
          <Field label="Logo" hint="PNG, JPEG of WebP; wordt publiek opgeslagen.">
            <input
              name="logo"
              type="file"
              accept=".png,.jpg,.jpeg,.webp"
              className="block w-full text-sm file:mr-3 file:rounded-xl2 file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-brand-700"
              onChange={e => {
                const f = e.target.files?.[0]
                if (f) {
                  setPreview(URL.createObjectURL(f))
                  setRemoveLogo(false)
                }
              }}
            />
          </Field>
          {branding.logoDocumentId && (
            <label className="flex items-center gap-2 text-sm md:col-span-2">
              <input type="checkbox" name="removeLogo" checked={removeLogo} onChange={e => setRemoveLogo(e.target.checked)} />
              Logo weghalen
            </label>
          )}
          <Field label="Hoofdkleur" hint="Knoppen, actieve tabbladen, iconen.">
            <div className="flex gap-2">
              <input type="color" value={color} onChange={e => setColor(e.target.value.toUpperCase())} className="h-10 w-12 rounded-lg border border-slate-200/70" aria-label="Kleur kiezen" />
              <input name="primaryColor" className={inputCls} value={color} onChange={e => setColor(e.target.value)} pattern="#[0-9A-Fa-f]{6}" />
            </div>
          </Field>
          <Field label="Accentkleur (optioneel)">
            <input name="accentColor" className={inputCls} defaultValue={branding.accentColor ?? ''} placeholder="#RRGGBB" pattern="#[0-9A-Fa-f]{6}" />
          </Field>
          <Field label="Kopbalk">
            <select name="headerStyle" className={inputCls} value={header} onChange={e => setHeader(e.target.value)}>
              <option value="LIGHT">Wit</option>
              <option value="DARK">Donker</option>
              <option value="BRAND">In de hoofdkleur</option>
            </select>
          </Field>
          <Field label="Website">
            <input name="websiteUrl" className={inputCls} defaultValue={branding.websiteUrl ?? ''} placeholder="https://" />
          </Field>
          <Field label="Service-e-mail" hint="Ook voor 'Eigendom claimen'.">
            <input name="supportEmail" type="email" className={inputCls} defaultValue={branding.supportEmail ?? ''} />
          </Field>
          <Field label="Servicetelefoon">
            <input name="supportPhone" className={inputCls} defaultValue={branding.supportPhone ?? ''} />
          </Field>
          <Field label="Supportpagina">
            <input name="supportUrl" className={inputCls} defaultValue={branding.supportUrl ?? ''} placeholder="https://" />
          </Field>
          <Field label="Voettekst" className="md:col-span-2">
            <input name="footerText" className={inputCls} defaultValue={branding.footerText ?? ''} maxLength={300} />
          </Field>
        </fieldset>
        {canEdit && (
          <button type="submit" disabled={pending} className={primaryBtn}>
            {pending ? 'Bewaren…' : 'Bewaren'}
          </button>
        )}
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Voorbeeld</p>
        <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-[#F7F7F8] shadow-sm">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 px-3 py-3" style={{ background: hbg, color: hfg }}>
            <div className="flex min-w-0 items-center gap-2">
              {preview && !removeLogo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="" className="h-7 max-w-[110px] object-contain" />
              ) : (
                <span className="truncate font-bold">{name || companyName}</span>
              )}
              <span className="text-[10px] leading-tight opacity-70">Digitaal Productpaspoort</span>
            </div>
            <span className="rounded-md px-2 py-1 text-[10px] font-semibold" style={{ background: color, color: onColor(color) }}>
              Paspoortlink
            </span>
          </div>
          <div className="space-y-3 p-3">
            <div className="rounded-xl bg-white p-3">
              <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: color, color: onColor(color) }}>
                Gepubliceerd v1
              </span>
              <p className="mt-2 text-base font-bold text-slate-900">Productnaam</p>
              <p className="text-xs text-slate-500">Ondertitel van het product</p>
            </div>
            <div className="flex gap-1.5">
              {['Overzicht', 'Specificaties', 'Onderhoud'].map((t, i) => (
                <span key={t} className="rounded-md px-2 py-1 text-[10px] font-medium" style={i === 0 ? { background: color, color: onColor(color) } : { background: '#EEEEF0', color: '#111' }}>
                  {t}
                </span>
              ))}
            </div>
            <div className="rounded-xl bg-white p-3 text-xs text-slate-600">
              Recycleerbaarheid <b className="float-right text-slate-900">92%</b>
              <div className="mt-2 h-1.5 rounded-full" style={{ background: `${color}22` }}>
                <div className="h-1.5 w-[92%] rounded-full" style={{ background: color }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  )
}
