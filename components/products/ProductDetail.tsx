'use client'

import * as React from 'react'
import { clsx } from 'clsx'
import type { Product } from '@/lib/mock/products'

const tabs = [
  'Overview',
  'Attributes',
  'Content',
  'Documents',
  'Compliance & DPP',
  'Certificates',
  'Distribution',
  'Audit',
] as const

type Tab = (typeof tabs)[number]

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
      <p className="text-sm font-semibold">{value}</p>
    </div>
  )
}

export function ProductDetail({ product }: { product: Product }) {
  const [tab, setTab] = React.useState<Tab>('Overview')
  return (
    <div className="space-y-6">
      <div className="surface p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-xs font-semibold text-brand-700 dark:text-brand-200">{product.category}</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">{product.title}</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Head product: {product.headCode}</p>
          </div>
          <div className="flex gap-2">
            <button className="rounded-xl2 border border-slate-200/70 bg-white/70 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-100">
              Edit
            </button>
            <button className="rounded-xl2 bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700">
              Validate
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <Field label="UUID" value={product.uuid} />
          <Field label="Status" value={product.status} />
          <Field label="Completeness" value={`${Math.round(product.completeness * 100)}%`} />
          <Field label="Issues" value={`${product.issues}`} />
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {tabs.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={clsx(
                'rounded-xl2 px-3 py-2 text-sm font-semibold transition-colors',
                tab === t
                  ? 'bg-brand-600 text-white'
                  : 'border border-slate-200/70 bg-white/70 text-slate-700 hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-100'
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="surface p-4">
        {tab === 'Overview' && (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl2 border border-slate-200/70 bg-white/70 p-4 dark:border-slate-800/70 dark:bg-slate-900/30">
              <p className="text-sm font-semibold">Basisinformatie</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Titel, beschrijving, identifiers, lifecycle status.
              </p>
            </div>
            <div className="rounded-xl2 border border-slate-200/70 bg-white/70 p-4 dark:border-slate-800/70 dark:bg-slate-900/30">
              <p className="text-sm font-semibold">OSPI historiek</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Oude codes → redirects, auditbaar.
              </p>
            </div>
          </div>
        )}

        {tab === 'Attributes' && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Attributenset per categorie (ETIM-achtige kaart). In MVP: overzicht + validatie.
            </p>
            <div className="rounded-xl2 border border-slate-200/70 bg-white/70 p-4 dark:border-slate-800/70 dark:bg-slate-900/30">
              <p className="text-sm font-semibold">Voorbeeld attributen</p>
              <ul className="mt-2 list-disc pl-5 text-sm text-slate-600 dark:text-slate-300">
                <li>Materiaal: RVS</li>
                <li>Vermogen: 1.5 kW</li>
                <li>Spanning: 230 V</li>
              </ul>
            </div>
          </div>
        )}

        {tab === 'Content' && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Meertalige titel/omschrijving, media en accessibility metadata.
            </p>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-xl2 border border-slate-200/70 bg-white/70 p-4 dark:border-slate-800/70 dark:bg-slate-900/30">
                <p className="text-sm font-semibold">NL</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Korte beschrijving…</p>
              </div>
              <div className="rounded-xl2 border border-slate-200/70 bg-white/70 p-4 dark:border-slate-800/70 dark:bg-slate-900/30">
                <p className="text-sm font-semibold">EN</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Short description…</p>
              </div>
            </div>
          </div>
        )}

        {tab === 'Documents' && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Secure docs (datasheet, manual, SDS) + versiebeheer.
            </p>
            <div className="rounded-xl2 border border-slate-200/70 bg-white/70 p-4 dark:border-slate-800/70 dark:bg-slate-900/30">
              <p className="text-sm font-semibold">Nog geen documenten gekoppeld</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Upload via Documenten-module.</p>
            </div>
          </div>
        )}

        {tab === 'Compliance & DPP' && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              DPP readiness per categorie, materials, repairability, sustainability.
            </p>
            <div className="rounded-xl2 border border-slate-200/70 bg-white/70 p-4 dark:border-slate-800/70 dark:bg-slate-900/30">
              <p className="text-sm font-semibold">DPP status</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Missing fields: materials, recycling info, origin.
              </p>
            </div>
          </div>
        )}

        {tab === 'Certificates' && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Certificaten & keurmerken met geldigheid en bewijsdocumenten.
            </p>
            <div className="rounded-xl2 border border-slate-200/70 bg-white/70 p-4 dark:border-slate-800/70 dark:bg-slate-900/30">
              <p className="text-sm font-semibold">Geen certificaten geregistreerd</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Voeg CE/labels toe in Compliance.</p>
            </div>
          </div>
        )}

        {tab === 'Distribution' && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              MVP read-only: welke partners dit product zien, en welke datagroepen.
            </p>
            <div className="rounded-xl2 border border-slate-200/70 bg-white/70 p-4 dark:border-slate-800/70 dark:bg-slate-900/30">
              <p className="text-sm font-semibold">Nog geen partner-distributie</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Koppel partners in de Partners-module.
              </p>
            </div>
          </div>
        )}

        {tab === 'Audit' && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              ISO27001-compatibel: wie wijzigde wat, wanneer, waarom.
            </p>
            <div className="rounded-xl2 border border-slate-200/70 bg-white/70 p-4 dark:border-slate-800/70 dark:bg-slate-900/30">
              <p className="text-sm font-semibold">Laatste wijzigingen</p>
              <ul className="mt-2 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <li>Vandaag – Documents policy gewijzigd door Admin</li>
                <li>Gisteren – Attributen gevalideerd door Data Steward</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
