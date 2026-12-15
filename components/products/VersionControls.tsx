'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Badge, inputCls, Notice, primaryBtn, secondaryBtn } from '@/components/ui/kit'
import type { CertificateView, DocumentView } from '@/lib/ospi/types'
import { addCertificate, setCertificateVersions, setDocumentVersions, withdrawCertificate } from '@/app/(app)/products/[id]/versionActions'

/** "Alle versies", "Vanaf versie 2", "Versie 1 t/m 2". */
export function versionLabel(from?: number | null, to?: number | null): string {
  if (from == null && to == null) return 'Alle versies'
  if (from != null && to != null) return from === to ? `Alleen versie ${from}` : `Versie ${from} t/m ${to}`
  if (from != null) return `Vanaf versie ${from}`
  return `T/m versie ${to}`
}

/**
 * Which product versions a document, image or certificate applies to. Items (serials, batches)
 * show the content of the version they were made under on their passport page.
 */
export function VersionRange({
  from,
  to,
  maxVersion,
  onSave,
}: {
  from?: number | null
  to?: number | null
  maxVersion: number
  onSave: (from: number | null, to: number | null) => Promise<{ ok: boolean; error?: string }>
}) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [f, setF] = React.useState<string>(from != null ? String(from) : '')
  const [t, setT] = React.useState<string>(to != null ? String(to) : '')
  const [error, setError] = React.useState<string | null>(null)
  const [pending, start] = React.useTransition()
  const options = Array.from({ length: Math.max(maxVersion, from ?? 0, to ?? 0, 1) }, (_, i) => i + 1)
  if (!open) {
    return (
      <button type="button" className="text-xs text-brand-700 hover:underline dark:text-brand-200" onClick={() => setOpen(true)} title="Voor welke productversies geldt dit?">
        {versionLabel(from, to)}
      </button>
    )
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-1 text-xs">
      <select aria-label="Vanaf versie" className={`${inputCls} !w-auto !py-1 text-xs`} value={f} onChange={e => setF(e.target.value)}>
        <option value="">vanaf de eerste</option>
        {options.map(n => (
          <option key={n} value={n}>
            vanaf versie {n}
          </option>
        ))}
      </select>
      <select aria-label="Tot en met versie" className={`${inputCls} !w-auto !py-1 text-xs`} value={t} onChange={e => setT(e.target.value)}>
        <option value="">en later</option>
        {options.map(n => (
          <option key={n} value={n}>
            t/m versie {n}
          </option>
        ))}
      </select>
      <button
        type="button"
        className={`${secondaryBtn} !px-2 !py-1 text-xs`}
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await onSave(f ? Number(f) : null, t ? Number(t) : null)
            if (!r.ok) {
              setError(r.error ?? 'Mislukt.')
              return
            }
            setError(null)
            setOpen(false)
            router.refresh()
          })
        }
      >
        {pending ? '…' : 'Bewaar'}
      </button>
      {error && <span className="text-rose-700">{error}</span>}
    </span>
  )
}

export function DocumentVersionRange({ productId, doc, maxVersion }: { productId: string; doc: DocumentView; maxVersion: number }) {
  return (
    <VersionRange
      from={doc.revisionFrom}
      to={doc.revisionTo}
      maxVersion={maxVersion}
      onSave={(f, t) => setDocumentVersions(productId, doc.id, f, t)}
    />
  )
}

const KINDS: [string, string][] = [
  ['CERTIFICATE', 'Certificaat'],
  ['DECLARATION_OF_CONFORMITY', 'Conformiteitsverklaring'],
  ['TEST_REPORT', 'Testrapport'],
  ['LICENCE', 'Licentie'],
  ['OTHER', 'Andere'],
]
const STATUS: Record<string, [string, 'good' | 'warn' | 'crit' | 'neutral']> = {
  VALID: ['Geldig', 'good'],
  EXPIRING: ['Verloopt binnenkort', 'warn'],
  EXPIRED: ['Verlopen', 'crit'],
  NOT_YET_VALID: ['Nog niet geldig', 'neutral'],
  REPLACED: ['Vervangen', 'neutral'],
  WITHDRAWN: ['Ingetrokken', 'neutral'],
}
const VIS: Record<string, string> = { PUBLIC: 'Iedereen (paspoortpagina)', PARTNERS: 'Partners', PRIVATE: 'Alleen jouw bedrijf' }

/**
 * The product's certificates: the one place where they are entered. The passport page shows the
 * public, valid ones for the product version of the item that is scanned.
 */
export function CertificatesManager({
  productId,
  certificates,
  evidence,
  maxVersion,
}: {
  productId: string
  certificates: CertificateView[] | null
  /** Uploaded files that can serve as proof (certificate, declaration, test report documents). */
  evidence: DocumentView[]
  maxVersion: number
}) {
  const router = useRouter()
  const [pending, start] = React.useTransition()
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null)
  const [form, setForm] = React.useState({
    kind: 'CERTIFICATE',
    scheme: '',
    issuer: '',
    reference: '',
    validUntil: '',
    statedBy: 'THIRD_PARTY' as 'SELF_DECLARED' | 'THIRD_PARTY',
    visibility: 'PUBLIC' as 'PRIVATE' | 'PARTNERS' | 'PUBLIC',
    documentId: '',
    revisionFrom: '',
  })
  const set = (k: keyof typeof form, v: string) => setForm(p => ({ ...p, [k]: v }))
  const add = () =>
    start(async () => {
      const r = await addCertificate(productId, {
        kind: form.kind,
        scheme: form.scheme,
        issuer: form.issuer || null,
        reference: form.reference || null,
        validUntil: form.validUntil || null,
        statedBy: form.statedBy,
        visibility: form.visibility,
        documentId: form.documentId || null,
        revisionFrom: form.revisionFrom ? Number(form.revisionFrom) : null,
      })
      if (!r.ok) {
        setMsg({ ok: false, text: r.error })
        return
      }
      setMsg({ ok: true, text: 'Certificaat toegevoegd.' })
      setForm(p => ({ ...p, scheme: '', issuer: '', reference: '', validUntil: '', documentId: '' }))
      router.refresh()
    })
  const current = (certificates ?? []).filter(c => c.status !== 'WITHDRAWN' && c.status !== 'REPLACED')
  return (
    <div className="space-y-4">
      <div className="surface p-4">
        <p className="text-sm font-semibold">Certificaten ({current.length})</p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Hier voer je certificaten in, één keer. Publieke, geldige certificaten verschijnen op de paspoortpagina, voor de productversies waarvoor ze gelden.
        </p>
        {certificates === null ? (
          <Notice tone="warn">Certificaten konden niet geladen worden.</Notice>
        ) : current.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">Nog geen certificaten bij dit product.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-200/70 dark:divide-slate-800/70">
            {current.map(c => (
              <li key={c.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="font-semibold">
                    {c.scheme} <span className="font-normal text-slate-500">· {KINDS.find(k => k[0] === c.kind)?.[1] ?? c.kind}</span>
                  </p>
                  <p className="text-xs text-slate-500">
                    {[c.issuer, c.reference, c.validUntil ? `geldig tot ${new Date(c.validUntil).toLocaleDateString('nl-BE')}` : null, c.statedBy === 'THIRD_PARTY' ? 'door een derde partij' : 'eigen verklaring']
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-slate-500">{VIS[c.visibility] ?? c.visibility}</span>
                    <span className="text-slate-300">|</span>
                    <VersionRange from={c.revisionFrom} to={c.revisionTo} maxVersion={maxVersion} onSave={(f, t) => setCertificateVersions(productId, c, f, t)} />
                    {c.evidenceUrl && (
                      <a href={c.evidenceUrl} target="_blank" rel="noreferrer" className="text-brand-700 hover:underline dark:text-brand-200">
                        Bewijsstuk
                      </a>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={STATUS[c.status]?.[1] ?? 'neutral'}>{STATUS[c.status]?.[0] ?? c.status}</Badge>
                  <button
                    type="button"
                    className={`${secondaryBtn} !px-2 !py-1 text-xs`}
                    disabled={pending}
                    onClick={() =>
                      start(async () => {
                        const r = await withdrawCertificate(productId, c.id, 'Ingetrokken in ProductDB')
                        setMsg(r.ok ? { ok: true, text: 'Ingetrokken.' } : { ok: false, text: r.error })
                        if (r.ok) router.refresh()
                      })
                    }
                  >
                    Intrekken
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="surface p-4">
        <p className="text-sm font-semibold">Certificaat toevoegen</p>
        {msg && <Notice tone={msg.ok ? 'success' : 'error'}>{msg.text}</Notice>}
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Soort
            <select className={`${inputCls} mt-1`} value={form.kind} onChange={e => set('kind', e.target.value)}>
              {KINDS.map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Norm of keurmerk *
            <input className={`${inputCls} mt-1`} value={form.scheme} onChange={e => set('scheme', e.target.value)} placeholder="Bv. CE, ATEX, ISO 9001:2015" />
          </label>
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Uitgever
            <input className={`${inputCls} mt-1`} value={form.issuer} onChange={e => set('issuer', e.target.value)} placeholder="Bv. TÜV SÜD" />
          </label>
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Nummer
            <input className={`${inputCls} mt-1`} value={form.reference} onChange={e => set('reference', e.target.value)} />
          </label>
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Geldig tot
            <input type="date" className={`${inputCls} mt-1`} value={form.validUntil} onChange={e => set('validUntil', e.target.value)} />
          </label>
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Afgegeven door
            <select className={`${inputCls} mt-1`} value={form.statedBy} onChange={e => set('statedBy', e.target.value)}>
              <option value="THIRD_PARTY">Een derde partij (keuringsinstantie)</option>
              <option value="SELF_DECLARED">Eigen verklaring</option>
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Zichtbaar voor
            <select className={`${inputCls} mt-1`} value={form.visibility} onChange={e => set('visibility', e.target.value)}>
              {Object.entries(VIS).map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Bewijsstuk
            <select className={`${inputCls} mt-1`} value={form.documentId} onChange={e => set('documentId', e.target.value)}>
              <option value="">Geen (of eerst uploaden bij Documenten)</option>
              {evidence.map(d => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Geldt voor
            <select className={`${inputCls} mt-1`} value={form.revisionFrom} onChange={e => set('revisionFrom', e.target.value)}>
              <option value="">Alle productversies</option>
              {Array.from({ length: Math.max(maxVersion, 1) }, (_, i) => i + 1).map(n => (
                <option key={n} value={n}>
                  Vanaf versie {n}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button type="button" className={`${primaryBtn} mt-3`} disabled={pending || !form.scheme.trim()} onClick={add}>
          {pending ? 'Bezig…' : 'Toevoegen'}
        </button>
      </div>
    </div>
  )
}
