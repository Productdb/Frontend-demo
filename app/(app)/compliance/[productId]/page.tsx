import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PassportEditor } from '@/components/compliance/PassportEditor'
import { PageHeader } from '@/components/layout/PageHeader'
import { ActionButton } from '@/components/ui/ActionButton'
import { Badge, Card, dangerBtn, Notice, primaryBtn } from '@/components/ui/kit'
import { formatDate, label } from '@/lib/ospi/format'
import { ospi, ospiOrNull, softly } from '@/lib/ospi/server'
import type { DppProfile, MeView, PassportView, ProductView, UnitView } from '@/lib/ospi/types'
import { createPassport, discardDraft, publishPassport } from '../actions'

export default async function PassportPage({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params
  const [product, passport, me, units] = await Promise.all([
    ospiOrNull<ProductView>(`/api/v1/products/${productId}`),
    ospiOrNull<PassportView>(`/api/v1/products/${productId}/passport`),
    ospi<MeView>('/api/v1/auth/me'),
    softly(ospi<UnitView[]>('/api/v1/units'), [] as UnitView[]),
  ])
  if (!product) notFound()
  const can = (p: string) => me.permissions.includes(p)

  const header = (
    <PageHeader
      eyebrow="Digitaal productpaspoort"
      title={product.name}
      subtitle={`${product.ospiId}${passport ? ` · profiel ${passport.profile.code} v${passport.profile.version}` : ''}`}
    />
  )

  if (!passport) {
    return (
      <div className="space-y-6">
        {header}
        <Card title="Nog geen paspoort">
          <p className="text-sm text-slate-600 dark:text-slate-300">Maak een paspoort aan om de gegevens in te vullen. Het blijft een concept tot je het publiceert.</p>
          {can('dpp:write') && (
            <div className="mt-3">
              <ActionButton action={createPassport.bind(null, productId)} className={primaryBtn}>
                Paspoort aanmaken
              </ActionButton>
            </div>
          )}
        </Card>
      </div>
    )
  }

  const profile = await ospi<DppProfile>(`/api/v1/dpp/profiles/${passport.profile.code}`, { query: { version: passport.profile.version } })
  const base = passport.draft ?? passport.published
  const v = passport.validation
  const canEdit = can('dpp:write')

  return (
    <div className="space-y-6">
      {header}
      <div className="flex flex-wrap items-center gap-2">
        <Link href="/compliance" className="text-sm text-brand-700 hover:underline dark:text-brand-200">
          ← Compliance & DPP
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Status">
          <div className="space-y-2 text-sm">
            <p>
              {passport.draft ? <Badge tone="warn">Concept v{passport.draft.version}</Badge> : <Badge>Geen concept</Badge>}{' '}
              {passport.published && <Badge tone={passport.published.status === 'SUSPENDED' ? 'crit' : 'good'}>Gepubliceerd v{passport.published.version}</Badge>}
            </p>
            {passport.published?.publishedAt && <p className="text-xs text-slate-500">Gepubliceerd op {formatDate(passport.published.publishedAt)}</p>}
            {passport.published && (
              <a href={passport.publicUrl} target="_blank" rel="noreferrer" className="text-xs text-brand-700 hover:underline dark:text-brand-200">
                Publieke pagina openen
              </a>
            )}
          </div>
        </Card>
        <Card title="Volledigheid">
          {v ? (
            <div className="space-y-1 text-sm">
              <p className="text-2xl font-semibold">{v.completeness.percent}%</p>
              <p className="text-xs text-slate-500">
                Verplicht {v.completeness.requiredFilled}/{v.completeness.requiredTotal} · alle velden {v.completeness.filled}/{v.completeness.total}
              </p>
              <p className="text-xs">{v.errors.length ? `${v.errors.length} fout(en) houden publiceren tegen.` : v.warnings.length ? `${v.warnings.length} waarschuwing(en).` : 'Geen problemen.'}</p>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Geen concept om te controleren.</p>
          )}
        </Card>
        <Card title="Acties">
          <div className="flex flex-wrap gap-2">
            {passport.draft && can('dpp:publish') && (
              <ActionButton
                action={publishPassport.bind(null, productId)}
                className={primaryBtn}
                disabled={!v?.publishable}
                confirm={`Concept v${passport.draft.version} publiceren? De publieke link toont dan deze versie.`}
              >
                Publiceren
              </ActionButton>
            )}
            {passport.draft && passport.published && canEdit && (
              <ActionButton action={discardDraft.bind(null, productId)} className={dangerBtn} confirm="Concept weggooien? De gepubliceerde versie blijft staan.">
                Concept weggooien
              </ActionButton>
            )}
            {!passport.draft && canEdit && <span className="text-xs text-slate-500">Bewaar een wijziging om een nieuw concept te starten.</span>}
          </div>
          {passport.draft && !v?.publishable && <p className="mt-2 text-xs text-slate-500">Los eerst de fouten op om te kunnen publiceren.</p>}
        </Card>
      </div>

      {!canEdit && <Notice>Je rol mag paspoorten bekijken maar niet bewerken (dpp:write).</Notice>}
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Velden met <span className="text-rose-600">*</span> zijn verplicht in profiel {label(profile.definition.name, profile.code)}. Velden met &ldquo;Niet publiek&rdquo; staan niet op de publieke pagina.
      </p>

      <PassportEditor
        productId={productId}
        sections={profile.definition.sections}
        data={(base?.data ?? {}) as Record<string, Record<string, unknown>>}
        issues={[...(v?.errors ?? []), ...(v?.warnings ?? [])]}
        units={units}
        canEdit={canEdit}
      />
    </div>
  )
}
