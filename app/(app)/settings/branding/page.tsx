import Link from 'next/link'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card, Notice, secondaryBtn } from '@/components/ui/kit'
import { ospi, softly } from '@/lib/ospi/server'
import type { BrandingView, CompanyView, MeView } from '@/lib/ospi/types'
import { BrandingForm } from './BrandingForm'

/** The company's look on its public passport pages (OSPI ADR-R360). */
export default async function BrandingPage() {
  const [company, me, branding] = await Promise.all([
    ospi<CompanyView>('/api/v1/companies/me'),
    ospi<MeView>('/api/v1/auth/me'),
    softly<BrandingView | null>(ospi('/api/v1/companies/me/branding'), null),
  ])
  const canEdit = me.permissions.includes('company:write')
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Instellingen"
        title="Huisstijl van je paspoortpagina's"
        subtitle="Logo, kleuren en contactgegevens op de pagina achter de QR-code van al je producten."
      />
      <Link href="/settings" className={secondaryBtn}>
        ← Terug naar instellingen
      </Link>
      <Card subtitle={canEdit ? undefined : 'Alleen lezen: je hebt geen recht company:write.'}>
        {branding ? (
          <BrandingForm branding={branding} companyName={company.tradeName || company.legalName} canEdit={canEdit} />
        ) : (
          <Notice tone="warn">De OSPI-API kent de huisstijl van paspoortpagina&apos;s nog niet. Probeer later opnieuw.</Notice>
        )}
      </Card>
    </div>
  )
}
