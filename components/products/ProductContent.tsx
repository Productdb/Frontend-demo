'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import {
  changeProductStatus,
  searchOwnProducts,
  contentAction,
  createContent,
  updateContent,
  type ContentInput,
  type WriteResult,
} from '@/app/(app)/products/[id]/actions'
import type { ContentItem, ProductStatus } from '@/lib/ospi/types'

const inputClass =
  'w-full rounded-xl2 border border-slate-200/70 bg-white/80 px-2.5 py-1.5 text-sm outline-none focus:border-brand-300 focus:bg-white dark:border-slate-800/70 dark:bg-slate-900/30'
const button =
  'rounded-xl2 bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60'
const ghost =
  'rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-1.5 text-sm font-semibold shadow-sm hover:bg-white disabled:opacity-60 dark:border-slate-800/70 dark:bg-slate-900/30'

// ─── Product status ───────────────────────────────────────────────────────────

const statusLabel: Record<string, string> = { CONCEPT: 'Concept', ACTIVE: 'Actief', END_OF_LIFE: 'Einde levensduur' }
const nextSteps: Record<string, { to: 'ACTIVE' | 'END_OF_LIFE'; label: string; hint: string }[]> = {
  CONCEPT: [
    { to: 'ACTIVE', label: 'Activeren', hint: 'Het product is beschikbaar en wordt zichtbaar voor je partners.' },
    { to: 'END_OF_LIFE', label: 'Einde levensduur', hint: 'Het product komt niet (meer) op de markt.' },
  ],
  ACTIVE: [{ to: 'END_OF_LIFE', label: 'Einde levensduur', hint: 'Niet meer leverbaar; het paspoort en de code blijven bestaan.' }],
  END_OF_LIFE: [],
}

/** The product's lifecycle status with the steps OSPI allows (never back to concept). */
export function StatusControl({ productId, status }: { productId: string; status: ProductStatus | string }) {
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const [to, setTo] = React.useState<'ACTIVE' | 'END_OF_LIFE' | null>(null)
  const [reason, setReason] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [replaced, setReplaced] = React.useState(false)
  const [replacement, setReplacement] = React.useState<{ ospiId: string; name: string } | null>(null)
  const steps = nextSteps[status] ?? []

  return (
    <div className="relative">
      <button
        className={ghost + ' flex items-center gap-2'}
        onClick={() => {
          setOpen(o => !o)
          setError(null)
        }}
        aria-expanded={open}
      >
        <span
          className={
            'inline-block h-2 w-2 rounded-full ' +
            (status === 'ACTIVE' ? 'bg-emerald-500' : status === 'END_OF_LIFE' ? 'bg-slate-400' : 'bg-amber-500')
          }
        />
        Status: {statusLabel[status] ?? status}
        <span className="text-slate-400">▾</span>
      </button>
      {open && (
        // Phones: a sheet over the full width at the bottom; wider screens: a dropdown under the button.
        <div className="fixed inset-0 z-40 bg-slate-900/30 md:hidden" onClick={() => setOpen(false)} aria-hidden />
      )}
      {open && (
        <div className="fixed inset-x-3 bottom-3 z-50 max-h-[80vh] overflow-y-auto rounded-xl2 border border-slate-200/70 bg-white p-4 text-sm shadow-lg dark:border-slate-800/70 dark:bg-slate-900 md:absolute md:inset-x-auto md:bottom-auto md:right-0 md:z-20 md:mt-2 md:w-80 md:p-3">
          {steps.length === 0 ? (
            <p className="text-slate-600 dark:text-slate-300">Dit product is aan het einde van zijn levensduur. OSPI laat geen weg terug toe.</p>
          ) : (
            <>
              <p className="text-xs font-semibold text-slate-500">Status wijzigen naar</p>
              <div className="mt-2 space-y-2">
                {steps.map(s => (
                  <label key={s.to} className="flex cursor-pointer gap-2 rounded-lg p-2 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <input type="radio" name="to" checked={to === s.to} onChange={() => setTo(s.to)} className="mt-1" />
                    <span>
                      <span className="font-semibold">{s.label}</span>
                      <span className="block text-xs text-slate-500">{s.hint}</span>
                    </span>
                  </label>
                ))}
              </div>
              {to === 'END_OF_LIFE' && (
                <div className="mt-2 rounded-lg border border-slate-200/70 p-2 dark:border-slate-700">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={replaced}
                      onChange={e => {
                        setReplaced(e.target.checked)
                        if (!e.target.checked) setReplacement(null)
                      }}
                    />
                    <span className="font-semibold">Vervangen door een ander product</span>
                  </label>
                  {replaced && <ReplacementPicker productId={productId} value={replacement} onChange={setReplacement} />}
                </div>
              )}
              <input value={reason} onChange={e => setReason(e.target.value)} placeholder="Reden (optioneel)" className={inputClass + ' mt-2'} />
              <p className="mt-2 text-xs text-slate-500">Terug naar Concept kan niet meer na deze stap.</p>
              {error && (
                <p role="alert" className="mt-2 text-xs text-rose-700 dark:text-rose-300">
                  {error}
                </p>
              )}
              <div className="mt-3 flex justify-end gap-2">
                <button className={ghost} onClick={() => setOpen(false)} disabled={busy}>
                  Annuleren
                </button>
                <button
                  className={button}
                  disabled={!to || busy || (to === 'END_OF_LIFE' && replaced && !replacement)}
                  onClick={async () => {
                    if (!to) return
                    setBusy(true)
                    const r = await changeProductStatus(
                      productId,
                      to,
                      reason.trim() || null,
                      to === 'END_OF_LIFE' && replaced ? replacement?.ospiId : null
                    )
                    setBusy(false)
                    if (!r.ok) return setError(r.error)
                    setOpen(false)
                    setTo(null)
                    setReason('')
                    setReplaced(false)
                    setReplacement(null)
                    router.refresh()
                  }}
                >
                  {busy ? 'Bezig…' : 'Bevestigen'}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

/** Search your products by name or OSPI code, or type another company's OSPI code. */
function ReplacementPicker({
  productId,
  value,
  onChange,
}: {
  productId: string
  value: { ospiId: string; name: string } | null
  onChange: (v: { ospiId: string; name: string } | null) => void
}) {
  const [q, setQ] = React.useState('')
  const [hits, setHits] = React.useState<{ id: string; ospiId: string; name: string; status: string }[]>([])
  const [loading, setLoading] = React.useState(false)
  React.useEffect(() => {
    if (value) return
    let stop = false
    setLoading(true)
    const t = setTimeout(async () => {
      const r = await searchOwnProducts(q, productId)
      if (!stop) {
        setHits(r)
        setLoading(false)
      }
    }, 250)
    return () => {
      stop = true
      clearTimeout(t)
    }
  }, [q, productId, value])

  if (value) {
    return (
      <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-slate-50 p-2 dark:bg-slate-800/50">
        <span className="min-w-0">
          <span className="block truncate font-semibold">{value.name}</span>
          <span className="block truncate text-xs text-slate-500">{value.ospiId}</span>
        </span>
        <button type="button" className="shrink-0 text-xs font-semibold text-brand-700 hover:underline" onClick={() => onChange(null)}>
          Wijzigen
        </button>
      </div>
    )
  }
  const typedCode = /^OSPI-/i.test(q.trim()) ? q.trim().toUpperCase() : null
  return (
    <div className="mt-2">
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Zoek op naam of OSPI-code" className={inputClass} autoFocus />
      <ul className="mt-1 max-h-48 overflow-y-auto">
        {hits.map(h => (
          <li key={h.id}>
            <button
              type="button"
              onClick={() => onChange({ ospiId: h.ospiId, name: h.name })}
              className="w-full rounded-lg px-2 py-1.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50"
            >
              <span className="block truncate">{h.name}</span>
              <span className="block truncate text-xs text-slate-500">{h.ospiId}</span>
            </button>
          </li>
        ))}
        {typedCode && !hits.some(h => h.ospiId === typedCode) && (
          <li>
            <button
              type="button"
              onClick={() => onChange({ ospiId: typedCode, name: 'Product van een ander bedrijf' })}
              className="w-full rounded-lg px-2 py-1.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50"
            >
              <span className="block truncate">Deze OSPI-code gebruiken</span>
              <span className="block truncate text-xs text-slate-500">{typedCode}</span>
            </button>
          </li>
        )}
        {!loading && hits.length === 0 && !typedCode && <li className="px-2 py-1.5 text-xs text-slate-500">Geen producten gevonden.</li>}
      </ul>
    </div>
  )
}

// ─── Content for sellers ──────────────────────────────────────────────────────

const KINDS: { code: string; label: string }[] = [
  { code: 'BLOG', label: 'Blogpost' },
  { code: 'REVIEW', label: 'Productreview' },
  { code: 'NEWS', label: 'Nieuws' },
  { code: 'HOWTO', label: 'Handleiding / how-to' },
  { code: 'VIDEO', label: 'Video' },
  { code: 'OTHER', label: 'Overig' },
]
const kindLabel = (k: string) => KINDS.find(x => x.code === k)?.label ?? k
const contentStatus: Record<string, { label: string; cls: string }> = {
  DRAFT: { label: 'Concept', cls: 'bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-200' },
  PUBLISHED: { label: 'Gepubliceerd', cls: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200' },
  WITHDRAWN: { label: 'Ingetrokken', cls: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' },
}

function Field({ label, hint, children, wide }: { label: string; hint?: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={wide ? 'block sm:col-span-2' : 'block'}>
      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{label}</span>
      <div className="mt-1">{children}</div>
      {hint && <span className="mt-0.5 block text-xs text-slate-400">{hint}</span>}
    </label>
  )
}

const str = (f: FormData, k: string) => {
  const v = f.get(k)
  return typeof v === 'string' && v.trim() !== '' ? v.trim() : null
}

function inputOf(f: FormData, productCode: string, kind: string): ContentInput {
  const rating = str(f, 'rating')
  return {
    kind,
    title: str(f, 'title') ?? '',
    summary: str(f, 'summary'),
    body: (f.get('body') as string) ?? '',
    language: str(f, 'language') ?? 'nl',
    coverImageUrl: str(f, 'coverImageUrl'),
    canonicalUrl: str(f, 'canonicalUrl'),
    videoUrl: str(f, 'videoUrl'),
    authorName: str(f, 'authorName'),
    sourceName: kind === 'REVIEW' ? str(f, 'sourceName') : null,
    rating: kind === 'REVIEW' && rating ? Number(rating.replace(',', '.')) : null,
    tags: (str(f, 'tags') ?? '')
      .split(',')
      .map(t => t.trim())
      .filter(Boolean),
    // About this product; content about the whole range is made via the API.
    productCodes: [productCode],
  }
}

function ContentForm({
  productId,
  productCode,
  item,
  images,
  onDone,
}: {
  productId: string
  productCode: string
  item?: ContentItem
  images: { name: string; url: string }[]
  onDone: () => void
}) {
  const router = useRouter()
  const [kind, setKind] = React.useState(item?.kind ?? 'BLOG')
  const [busy, setBusy] = React.useState<null | 'save' | 'publish'>(null)
  const [result, setResult] = React.useState<WriteResult | null>(null)
  const [preview, setPreview] = React.useState(false)
  const [body, setBody] = React.useState(item?.body ?? '')

  async function submit(form: HTMLFormElement, publish: boolean) {
    const input = inputOf(new FormData(form), productCode, kind)
    setBusy(publish ? 'publish' : 'save')
    setResult(null)
    let r: WriteResult
    if (item) {
      r = await updateContent(productId, item.id, item.version, input)
      if (r.ok && publish && item.status === 'DRAFT') r = await contentAction(productId, item.id, 'publish')
    } else {
      r = await createContent(productId, input, publish)
    }
    setBusy(null)
    if (!r.ok) return setResult(r)
    onDone()
    router.refresh()
  }

  return (
    <form
      className="rounded-xl2 border border-slate-200/70 bg-slate-50/60 p-4 dark:border-slate-800/70 dark:bg-slate-900/30"
      onSubmit={e => {
        e.preventDefault()
        submit(e.currentTarget, false)
      }}
    >
      <h4 className="text-sm font-semibold">{item ? 'Content bewerken' : 'Nieuwe content'}</h4>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Soort">
          <select value={kind} onChange={e => setKind(e.target.value)} className={inputClass}>
            {KINDS.map(k => (
              <option key={k.code} value={k.code}>
                {k.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Taal" hint="Bijv. nl, nl-BE, fr, en">
          <input name="language" defaultValue={item?.language ?? 'nl'} className={inputClass} />
        </Field>
        <Field label="Titel" wide>
          <input name="title" required maxLength={200} defaultValue={item?.title} className={inputClass} />
        </Field>
        <Field label="Samenvatting" hint="Korte teaser voor overzichten (max. 1000 tekens)" wide>
          <textarea name="summary" rows={2} maxLength={1000} defaultValue={item?.summary ?? ''} className={inputClass} />
        </Field>
        <div className="sm:col-span-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Tekst</span>
            <div className="flex gap-1 text-xs">
              <button type="button" onClick={() => setPreview(false)} className={'rounded-lg px-2 py-0.5 ' + (!preview ? 'bg-white font-semibold shadow-sm dark:bg-slate-800' : 'text-slate-500')}>
                Schrijven
              </button>
              <button type="button" onClick={() => setPreview(true)} className={'rounded-lg px-2 py-0.5 ' + (preview ? 'bg-white font-semibold shadow-sm dark:bg-slate-800' : 'text-slate-500')}>
                Voorbeeld
              </button>
            </div>
          </div>
          <textarea
            name="body"
            rows={10}
            value={body}
            onChange={e => setBody(e.target.value)}
            className={inputClass + ' mt-1 font-mono text-[13px]' + (preview ? ' hidden' : '')}
            placeholder={'## Tussentitel\nGewone tekst. **Vet**, *cursief*, [link](https://…)\n\n- opsomming'}
          />
          {preview && <Markdown text={body} />}
          <span className="mt-0.5 block text-xs text-slate-400">Markdown: ## tussentitel, **vet**, *cursief*, - lijst, [tekst](https://link). Verkopers krijgen de tekst zo door.</span>
        </div>
        {kind === 'REVIEW' && (
          <>
            <Field label="Bron van de review" hint="Magazine, website of persoon">
              <input name="sourceName" defaultValue={item?.sourceName ?? ''} className={inputClass} />
            </Field>
            <Field label="Score (0 tot 5)">
              <input name="rating" inputMode="decimal" defaultValue={item?.rating ?? ''} className={inputClass} />
            </Field>
          </>
        )}
        <Field label="Auteur">
          <input name="authorName" defaultValue={item?.authorName ?? ''} className={inputClass} />
        </Field>
        <Field label="Tags" hint="Gescheiden door komma's">
          <input name="tags" defaultValue={item?.tags.join(', ') ?? ''} className={inputClass} />
        </Field>
        <Field label="Afbeelding (https-link)" hint={images.length ? 'Of kies een afbeelding uit Media hieronder' : 'Laad eerst een afbeelding op in Media, of plak een link'} wide>
          <input name="coverImageUrl" id="coverImageUrl" defaultValue={item?.coverImageUrl ?? ''} className={inputClass} placeholder="https://" />
          {images.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {images.slice(0, 8).map(img => (
                <button
                  type="button"
                  key={img.url}
                  title={img.name}
                  onClick={e => {
                    const el = (e.currentTarget.closest('form') as HTMLFormElement).elements.namedItem('coverImageUrl') as HTMLInputElement
                    el.value = img.url
                  }}
                  className="h-12 w-12 overflow-hidden rounded-lg border border-slate-200/70 dark:border-slate-700"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={img.name} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </Field>
        {kind === 'VIDEO' && (
          <Field label="Videolink" hint="YouTube, Vimeo of eigen host (https)" wide>
            <input name="videoUrl" defaultValue={item?.videoUrl ?? ''} className={inputClass} placeholder="https://" />
          </Field>
        )}
        <Field label="Origineel op je eigen website" hint="Verkopers kunnen dit als canonical link gebruiken (goed voor SEO)" wide>
          <input name="canonicalUrl" defaultValue={item?.canonicalUrl ?? ''} className={inputClass} placeholder="https://" />
        </Field>
      </div>
      {result && !result.ok && (
        <div role="alert" className="mt-3 text-sm text-rose-700 dark:text-rose-300">
          <p>{result.error}</p>
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={ghost} onClick={onDone} disabled={busy !== null}>
          Annuleren
        </button>
        <button type="submit" className={ghost} disabled={busy !== null}>
          {busy === 'save' ? 'Opslaan…' : item?.status === 'PUBLISHED' ? 'Wijziging publiceren' : 'Opslaan als concept'}
        </button>
        {(!item || item.status === 'DRAFT') && (
          <button
            type="button"
            className={button}
            disabled={busy !== null}
            onClick={e => submit(e.currentTarget.closest('form') as HTMLFormElement, true)}
          >
            {busy === 'publish' ? 'Publiceren…' : 'Publiceren naar verkopers'}
          </button>
        )}
      </div>
    </form>
  )
}

/** A small, safe Markdown preview (headings, bold, italics, links, lists, paragraphs). */
function Markdown({ text }: { text: string }) {
  const inline = (s: string, key: string): React.ReactNode[] => {
    const out: React.ReactNode[] = []
    const re = /\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g
    let last = 0
    let m: RegExpExecArray | null
    let i = 0
    while ((m = re.exec(s))) {
      if (m.index > last) out.push(s.slice(last, m.index))
      if (m[1]) out.push(<strong key={`${key}-${i++}`}>{m[1]}</strong>)
      else if (m[2]) out.push(<em key={`${key}-${i++}`}>{m[2]}</em>)
      else
        out.push(
          <a key={`${key}-${i++}`} href={m[4]} target="_blank" rel="noreferrer" className="text-brand-700 underline">
            {m[3]}
          </a>
        )
      last = m.index + m[0].length
    }
    if (last < s.length) out.push(s.slice(last))
    return out
  }
  const blocks = text.split(/\n{2,}/)
  return (
    <div className="mt-1 space-y-2 rounded-xl2 border border-slate-200/70 bg-white p-3 text-sm dark:border-slate-800/70 dark:bg-slate-900/40">
      {text.trim() === '' && <p className="text-slate-400">Nog geen tekst.</p>}
      {blocks.map((b, bi) => {
        const lines = b.split('\n')
        if (lines.every(l => /^\s*[-*] /.test(l)))
          return (
            <ul key={bi} className="list-disc pl-5">
              {lines.map((l, li) => (
                <li key={li}>{inline(l.replace(/^\s*[-*] /, ''), `${bi}-${li}`)}</li>
              ))}
            </ul>
          )
        const h = /^(#{1,3}) (.*)$/.exec(lines[0])
        if (h && lines.length === 1)
          return (
            <p key={bi} className={h[1].length === 1 ? 'text-lg font-semibold' : 'font-semibold'}>
              {inline(h[2], `${bi}`)}
            </p>
          )
        return (
          <p key={bi}>
            {lines.map((l, li) => (
              <React.Fragment key={li}>
                {li > 0 && <br />}
                {inline(l, `${bi}-${li}`)}
              </React.Fragment>
            ))}
          </p>
        )
      })}
    </div>
  )
}

function ItemActions({ productId, item, onEdit }: { productId: string; item: ContentItem; onEdit: () => void }) {
  const router = useRouter()
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const run = async (a: 'publish' | 'withdraw' | 'delete') => {
    setBusy(true)
    const r = await contentAction(productId, item.id, a)
    setBusy(false)
    if (!r.ok) setError(r.error)
    else router.refresh()
  }
  const link = 'text-xs font-semibold hover:underline disabled:opacity-60'
  return (
    <div className="flex flex-wrap items-center gap-3">
      {item.status !== 'WITHDRAWN' && (
        <button className={link + ' text-brand-700 dark:text-brand-200'} onClick={onEdit} disabled={busy}>
          Bewerken
        </button>
      )}
      {item.status === 'DRAFT' && (
        <>
          <button className={link + ' text-emerald-700 dark:text-emerald-300'} onClick={() => run('publish')} disabled={busy}>
            Publiceren
          </button>
          <button className={link + ' text-rose-700 dark:text-rose-300'} onClick={() => run('delete')} disabled={busy}>
            Verwijderen
          </button>
        </>
      )}
      {item.status === 'PUBLISHED' && (
        <button className={link + ' text-rose-700 dark:text-rose-300'} onClick={() => run('withdraw')} disabled={busy}>
          Intrekken
        </button>
      )}
      {error && <span className="text-xs text-rose-700">{error}</span>}
    </div>
  )
}

/**
 * The Content tab: blog posts, reviews, news and how-tos the producer pushes to the sellers it
 * supplies (never public). Sellers fetch them through OSPI's content feed or a webhook.
 */
export function ContentManager({
  productId,
  productCode,
  items,
  sellers,
  images,
  unavailable,
}: {
  productId: string
  productCode: string
  items: ContentItem[]
  /** Active connections where this company supplies; null if unknown. */
  sellers: number | null
  images: { name: string; url: string }[]
  unavailable?: boolean
}) {
  const [editing, setEditing] = React.useState<string | 'new' | null>(null)

  return (
    <div className="space-y-4">
      <div className="surface p-4 md:p-5">
        <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
          <div>
            <h3 className="text-sm font-semibold">Content voor je verkopers</h3>
            <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              Blogposts, productreviews, nieuws en how-to&apos;s over dit product. Gepubliceerde content gaat naar de verkopers die je via OSPI
              belevert, zodat hun website altijd de meest actuele info toont. Ze is nooit publiek.
            </p>
            {sellers !== null && (
              <p className="mt-2 text-xs text-slate-500">
                {sellers === 0
                  ? 'Je hebt nog geen gekoppelde verkopers: koppel ze via Partners, anders ziet niemand je content.'
                  : `${sellers} gekoppelde verkoper${sellers === 1 ? '' : 's'} ontvang${sellers === 1 ? 't' : 'en'} gepubliceerde content (API-feed en webhook).`}
              </p>
            )}
          </div>
          {editing === null && !unavailable && (
            <button className={button + ' shrink-0'} onClick={() => setEditing('new')}>
              Nieuwe content
            </button>
          )}
        </div>
        {unavailable && <p className="mt-3 text-sm text-amber-700 dark:text-amber-300">Content is nog niet beschikbaar in deze OSPI-omgeving.</p>}
      </div>

      {editing === 'new' && <ContentForm productId={productId} productCode={productCode} images={images} onDone={() => setEditing(null)} />}

      {items.length === 0 && editing !== 'new' && !unavailable && (
        <p className="surface p-4 text-sm text-slate-500">Nog geen content voor dit product.</p>
      )}

      {items.map(it =>
        editing === it.id ? (
          <ContentForm key={it.id} productId={productId} productCode={productCode} item={it} images={images} onDone={() => setEditing(null)} />
        ) : (
          <article key={it.id} className="surface flex flex-col gap-3 p-4 sm:flex-row">
            {it.coverImageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={it.coverImageUrl} alt="" className="h-28 w-full rounded-xl2 object-cover sm:h-24 sm:w-36" />
            )}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className={'rounded-full px-2 py-0.5 font-semibold ' + (contentStatus[it.status]?.cls ?? '')}>
                  {contentStatus[it.status]?.label ?? it.status}
                </span>
                <span className="text-slate-500">{kindLabel(it.kind)}</span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-500">{it.language}</span>
                {it.rating !== null && <span className="text-amber-600">★ {it.rating.toLocaleString('nl-BE')}/5</span>}
                <span className="text-slate-400">·</span>
                <span className="text-slate-500">
                  {new Date(it.publishedAt ?? it.updatedAt).toLocaleDateString('nl-BE', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
              <h4 className="mt-1 font-semibold">{it.title}</h4>
              {it.summary && <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{it.summary}</p>}
              {it.sourceName && <p className="mt-1 text-xs text-slate-500">Bron: {it.sourceName}</p>}
              <div className="mt-2">
                <ItemActions productId={productId} item={it} onEdit={() => setEditing(it.id)} />
              </div>
            </div>
          </article>
        )
      )}
    </div>
  )
}
