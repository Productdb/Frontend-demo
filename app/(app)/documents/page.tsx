import Link from 'next/link'
import { PageHeader } from '@/components/layout/PageHeader'
import { ActionButton } from '@/components/ui/ActionButton'
import { Badge, Card, cellCls, dangerBtn, NoAccess, rowCls, secondaryBtn, Table } from '@/components/ui/kit'
import { formatBytes, formatDate, kindLabel } from '@/lib/ospi/format'
import { FORBIDDEN, ospi, unlessForbidden } from '@/lib/ospi/server'
import { DOCUMENT_KINDS, type DocumentPage } from '@/lib/ospi/types'
import { removeDocument } from './actions'
import { UploadForm } from './UploadForm'

const PAGE_SIZE = 25

export default async function DocumentsPage({ searchParams }: { searchParams: Promise<{ kind?: string; page?: string }> }) {
  const sp = await searchParams
  const kind = (DOCUMENT_KINDS as readonly string[]).includes(sp.kind || '') ? sp.kind : undefined
  const page = Math.max(1, Number(sp.page) || 1)
  const docs = await unlessForbidden(ospi<DocumentPage>('/api/v1/documents', { query: { kind, page, pageSize: PAGE_SIZE } }))

  const href = (k: string | undefined, p = 1) => {
    const q = new URLSearchParams()
    if (k) q.set('kind', k)
    if (p > 1) q.set('page', String(p))
    const s = q.toString()
    return s ? `/documents?${s}` : '/documents'
  }

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Bibliotheek" title="Documenten" subtitle="Datasheets, handleidingen, certificaten en andere bestanden in OSPI, met versies." />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Documenten">
          {docs === FORBIDDEN ? (
            <NoAccess what="documenten" permission="dpp:read" />
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <Link href={href(undefined)} className={kind ? secondaryBtn : `${secondaryBtn} !bg-brand-600 !text-white`}>
                  Alle
                </Link>
                {DOCUMENT_KINDS.map(k => (
                  <Link key={k} href={href(k)} className={kind === k ? `${secondaryBtn} !bg-brand-600 !text-white` : secondaryBtn}>
                    {kindLabel(k)}
                  </Link>
                ))}
              </div>
              <Table head={['Titel', 'Soort', 'Zichtbaarheid', 'Opgeladen', '']} empty={docs.data.length === 0 && 'Geen documenten.'}>
                {docs.data.map(d => (
                  <tr key={d.id} className={rowCls}>
                    <td className={cellCls}>
                      <a href={`/api/documents/${d.id}/content`} className="font-semibold hover:underline">
                        {d.title}
                      </a>
                      <p className="text-xs text-slate-500">
                        {d.filename} · {formatBytes(d.sizeBytes)}
                        {d.language ? ` · ${d.language.toUpperCase()}` : ''}
                      </p>
                      {d.productId && (
                        <Link href={`/products/${d.productId}`} className="text-xs text-brand-700 hover:underline dark:text-brand-200">
                          Naar het product
                        </Link>
                      )}
                    </td>
                    <td className={cellCls}>{kindLabel(d.kind)}</td>
                    <td className={cellCls}>
                      {d.audience === 'PUBLIC' ? <Badge tone="brand">Publiek</Badge> : <Badge>Afgeschermd</Badge>}
                    </td>
                    <td className={`${cellCls} text-slate-500`}>{formatDate(d.createdAt)}</td>
                    <td className={cellCls}>
                      <ActionButton action={removeDocument.bind(null, d.id)} className={dangerBtn} confirm={`“${d.title}” verwijderen? De publieke link stopt; de historiek blijft bewaard.`}>
                        Verwijderen
                      </ActionButton>
                    </td>
                  </tr>
                ))}
              </Table>
              {docs.meta.total > PAGE_SIZE && (
                <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-300">
                  <p>
                    {docs.meta.total} documenten · pagina {page} van {Math.ceil(docs.meta.total / PAGE_SIZE)}
                  </p>
                  <div className="flex gap-2">
                    {page > 1 && (
                      <Link href={href(kind, page - 1)} className={secondaryBtn}>
                        Vorige
                      </Link>
                    )}
                    {page * PAGE_SIZE < docs.meta.total && (
                      <Link href={href(kind, page + 1)} className={secondaryBtn}>
                        Volgende
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </Card>
        <Card title="Opladen">
          <UploadForm />
        </Card>
      </div>
    </div>
  )
}
