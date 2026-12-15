'use client'

import * as React from 'react'
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import { Markdown } from '@tiptap/markdown'
import { uploadContentFile } from '@/app/(app)/products/[id]/actions'

export type AttachableFile = { title: string; url: string }

const inputClass =
  'w-full rounded-xl2 border border-slate-200/70 bg-white/80 px-2.5 py-1.5 text-sm outline-none focus:border-brand-300 focus:bg-white dark:border-slate-800/70 dark:bg-slate-900/30'

/**
 * A visual text editor (like a word processor) that stores Markdown, for marketing teams: headings,
 * bold, lists, quotes, links, images and links to documents. Images and documents come from the
 * product's public media and documents, or are uploaded on the spot as public documents of the
 * product, so the sellers that receive the article can open them.
 */
export function RichEditor({
  productId,
  value,
  onChange,
  images,
  documents,
}: {
  productId: string
  value: string
  onChange: (markdown: string) => void
  images: AttachableFile[]
  documents: AttachableFile[]
}) {
  const [source, setSource] = React.useState(false)
  const [panel, setPanel] = React.useState<null | 'image' | 'document' | 'link'>(null)
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, autolink: true, protocols: ['https', 'mailto'] } }),
      Image.configure({ HTMLAttributes: { class: 'rounded-xl2 max-h-80' } }),
      Placeholder.configure({ placeholder: 'Schrijf hier je artikel. Gebruik de knoppen hierboven voor titels, lijsten, afbeeldingen en documenten.' }),
      Markdown,
    ],
    content: value,
    contentType: 'markdown',
    editorProps: {
      attributes: {
        class:
          'prose prose-sm max-w-none min-h-[16rem] px-3 py-2 outline-none dark:prose-invert [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:font-semibold [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-5 [&_ol]:pl-5 [&_blockquote]:border-l-4 [&_blockquote]:pl-3 [&_blockquote]:text-slate-600 [&_a]:text-brand-700 [&_a]:underline [&_p]:my-2',
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getMarkdown()),
  })

  // Back from the Markdown view: load what was typed there.
  const toggleSource = () => {
    if (source && editor) editor.commands.setContent(value, { contentType: 'markdown' })
    setSource(s => !s)
    setPanel(null)
  }

  return (
    <div className="overflow-hidden rounded-xl2 border border-slate-200/70 bg-white dark:border-slate-800/70 dark:bg-slate-900/40">
      <Toolbar editor={editor} source={source} onSource={toggleSource} panel={panel} onPanel={p => setPanel(cur => (cur === p ? null : p))} />
      {panel === 'link' && editor && <LinkPanel editor={editor} onDone={() => setPanel(null)} />}
      {panel === 'image' && editor && (
        <FilePanel
          kind="image"
          productId={productId}
          files={images}
          onPick={f => {
            editor.chain().focus().setImage({ src: f.url, alt: f.title }).run()
            setPanel(null)
          }}
        />
      )}
      {panel === 'document' && editor && (
        <FilePanel
          kind="document"
          productId={productId}
          files={documents}
          onPick={f => {
            const { empty } = editor.state.selection
            if (empty) {
              editor
                .chain()
                .focus()
                .insertContent([
                  { type: 'text', text: `📄 ${f.title}`, marks: [{ type: 'link', attrs: { href: f.url } }] },
                  { type: 'text', text: ' ' },
                ])
                .run()
            } else {
              editor.chain().focus().extendMarkRange('link').setLink({ href: f.url }).run()
            }
            setPanel(null)
          }}
        />
      )}
      {source ? (
        <textarea
          value={value}
          onChange={e => onChange(e.target.value)}
          rows={14}
          className="block w-full resize-y border-0 bg-transparent px-3 py-2 font-mono text-[13px] outline-none"
        />
      ) : (
        <EditorContent editor={editor} />
      )}
    </div>
  )
}

function Toolbar({
  editor,
  source,
  onSource,
  panel,
  onPanel,
}: {
  editor: Editor | null
  source: boolean
  onSource: () => void
  panel: string | null
  onPanel: (p: 'image' | 'document' | 'link') => void
}) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e
        ? {
            bold: e.isActive('bold'),
            italic: e.isActive('italic'),
            h2: e.isActive('heading', { level: 2 }),
            h3: e.isActive('heading', { level: 3 }),
            ul: e.isActive('bulletList'),
            ol: e.isActive('orderedList'),
            quote: e.isActive('blockquote'),
            link: e.isActive('link'),
            canUndo: e.can().undo(),
            canRedo: e.can().redo(),
          }
        : null,
  })
  const off = source || !editor
  const btn = (active: boolean | undefined) =>
    'h-8 min-w-8 shrink-0 rounded-lg px-2 text-sm font-semibold disabled:opacity-40 ' +
    (active ? 'bg-brand-600 text-white' : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800')
  const run = (f: (e: Editor) => void) => () => editor && f(editor)
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-slate-200/70 bg-slate-50/80 p-1.5 dark:border-slate-800/70 dark:bg-slate-900/60">
      <button type="button" title="Tussentitel" className={btn(s?.h2)} disabled={off} onClick={run(e => e.chain().focus().toggleHeading({ level: 2 }).run())}>
        H2
      </button>
      <button type="button" title="Kleine tussentitel" className={btn(s?.h3)} disabled={off} onClick={run(e => e.chain().focus().toggleHeading({ level: 3 }).run())}>
        H3
      </button>
      <button type="button" title="Vet" className={btn(s?.bold)} disabled={off} onClick={run(e => e.chain().focus().toggleBold().run())}>
        <b>B</b>
      </button>
      <button type="button" title="Cursief" className={btn(s?.italic)} disabled={off} onClick={run(e => e.chain().focus().toggleItalic().run())}>
        <i>I</i>
      </button>
      <span className="mx-0.5 w-px shrink-0 bg-slate-200 dark:bg-slate-700" />
      <button type="button" title="Opsomming" className={btn(s?.ul)} disabled={off} onClick={run(e => e.chain().focus().toggleBulletList().run())}>
        • Lijst
      </button>
      <button type="button" title="Genummerde lijst" className={btn(s?.ol)} disabled={off} onClick={run(e => e.chain().focus().toggleOrderedList().run())}>
        1. Lijst
      </button>
      <button type="button" title="Citaat" className={btn(s?.quote)} disabled={off} onClick={run(e => e.chain().focus().toggleBlockquote().run())}>
        “ Citaat
      </button>
      <span className="mx-0.5 w-px shrink-0 bg-slate-200 dark:bg-slate-700" />
      <button type="button" title="Link" className={btn(s?.link || panel === 'link')} disabled={off} onClick={() => onPanel('link')}>
        🔗 Link
      </button>
      <button type="button" title="Afbeelding invoegen" className={btn(panel === 'image')} disabled={off} onClick={() => onPanel('image')}>
        🖼 Afbeelding
      </button>
      <button type="button" title="Document invoegen" className={btn(panel === 'document')} disabled={off} onClick={() => onPanel('document')}>
        📄 Document
      </button>
      <span className="mx-0.5 w-px shrink-0 bg-slate-200 dark:bg-slate-700" />
      <button type="button" title="Ongedaan maken" className={btn(false)} disabled={off || !s?.canUndo} onClick={run(e => e.chain().focus().undo().run())}>
        ↶
      </button>
      <button type="button" title="Opnieuw" className={btn(false)} disabled={off || !s?.canRedo} onClick={run(e => e.chain().focus().redo().run())}>
        ↷
      </button>
      <button type="button" title="Markdown-tekst bekijken of bewerken" className={btn(source) + ' ml-auto'} onClick={onSource}>
        {source ? 'Visueel' : 'Markdown'}
      </button>
    </div>
  )
}

function LinkPanel({ editor, onDone }: { editor: Editor; onDone: () => void }) {
  const [url, setUrl] = React.useState<string>((editor.getAttributes('link').href as string) ?? 'https://')
  const [text, setText] = React.useState('')
  const empty = editor.state.selection.empty && !editor.isActive('link')
  const apply = () => {
    const href = url.trim()
    if (!/^(https:\/\/|mailto:)/.test(href)) return
    if (empty) {
      editor
        .chain()
        .focus()
        .insertContent({ type: 'text', text: text.trim() || href, marks: [{ type: 'link', attrs: { href } }] })
        .run()
    } else {
      editor.chain().focus().extendMarkRange('link').setLink({ href }).run()
    }
    onDone()
  }
  return (
    <div className="flex flex-col gap-2 border-b border-slate-200/70 p-2 sm:flex-row dark:border-slate-800/70">
      {empty && <input value={text} onChange={e => setText(e.target.value)} placeholder="Tekst van de link" className={inputClass} />}
      <input
        value={url}
        onChange={e => setUrl(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter') {
            e.preventDefault()
            apply()
          }
        }}
        placeholder="https://"
        className={inputClass}
        autoFocus
      />
      <div className="flex shrink-0 gap-2">
        <button type="button" onClick={apply} className="rounded-xl2 bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white">
          Invoegen
        </button>
        {editor.isActive('link') && (
          <button
            type="button"
            onClick={() => {
              editor.chain().focus().extendMarkRange('link').unsetLink().run()
              onDone()
            }}
            className="rounded-xl2 px-3 py-1.5 text-sm font-semibold text-rose-700"
          >
            Verwijderen
          </button>
        )}
      </div>
    </div>
  )
}

/** Pick one of the product's public images/documents, or upload a new one (stored as a public product document). */
function FilePanel({
  kind,
  productId,
  files,
  onPick,
}: {
  kind: 'image' | 'document'
  productId: string
  files: AttachableFile[]
  onPick: (f: AttachableFile) => void
}) {
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const upload = async (file: File) => {
    setBusy(true)
    setError(null)
    const f = new FormData()
    f.set('file', file)
    const r = await uploadContentFile(productId, f)
    setBusy(false)
    if (!r.ok) return setError(r.error)
    onPick({ title: r.title, url: r.url })
  }
  return (
    <div className="border-b border-slate-200/70 p-2 dark:border-slate-800/70">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="rounded-xl2 bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {busy ? 'Opladen…' : kind === 'image' ? 'Nieuwe afbeelding opladen' : 'Nieuw document opladen'}
        </button>
        <span className="text-xs text-slate-500">
          {kind === 'image' ? 'Of kies een publieke afbeelding uit Media:' : 'Of kies een publiek document van dit product:'}
        </span>
        <input
          ref={inputRef}
          type="file"
          hidden
          accept={kind === 'image' ? 'image/png,image/jpeg,image/webp,image/gif' : '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip,.png,.jpg,.jpeg'}
          onChange={e => {
            const f = e.target.files?.[0]
            if (f) upload(f)
            e.target.value = ''
          }}
        />
      </div>
      {error && <p className="mt-1 text-xs text-rose-700">{error}</p>}
      {files.length === 0 ? (
        <p className="mt-2 text-xs text-slate-400">{kind === 'image' ? 'Nog geen publieke afbeeldingen.' : 'Nog geen publieke documenten.'}</p>
      ) : kind === 'image' ? (
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
          {files.map(f => (
            <button
              type="button"
              key={f.url}
              title={f.title}
              onClick={() => onPick(f)}
              className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200/70 hover:ring-2 hover:ring-brand-400 dark:border-slate-700"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.url} alt={f.title} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : (
        <ul className="mt-2 max-h-40 overflow-y-auto">
          {files.map(f => (
            <li key={f.url}>
              <button type="button" onClick={() => onPick(f)} className="w-full truncate rounded-lg px-2 py-1 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800/50">
                📄 {f.title}
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-1 text-[11px] text-slate-400">Nieuwe bestanden worden publieke documenten van dit product, zodat je verkopers ze kunnen openen.</p>
    </div>
  )
}
