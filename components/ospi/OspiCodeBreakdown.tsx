'use client'

import * as React from 'react'
import { clsx } from 'clsx'
import { parseOspiCode } from '@/lib/ospi/parse'

function Chip({ children, tone = 'neutral' }: { children: React.ReactNode; tone?: 'neutral' | 'brand' }) {
  const cls =
    tone === 'brand'
      ? 'bg-brand-100 text-brand-800 dark:bg-slate-900/60 dark:text-brand-200'
      : 'bg-slate-100 text-slate-700 dark:bg-slate-900/60 dark:text-slate-200'
  return <span className={clsx('rounded-xl2 px-2.5 py-1 text-xs font-semibold', cls)}>{children}</span>
}

export function OspiCodeBreakdown({ headCode, exampleFullCode }: { headCode: string; exampleFullCode?: string }) {
  const parsed = React.useMemo(() => parseOspiCode(exampleFullCode || headCode), [exampleFullCode, headCode])

  const headParts = headCode.split('-').filter(Boolean)
  const head = {
    prefix: headParts[0] || 'OSPI',
    company: headParts[1] || '—',
    category: headParts[2] || '—',
    productId: headParts[3] || '—',
  }

  return (
    <div className="surface p-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">OSPI structure</p>
          <p className="mt-1 text-sm font-semibold">Head product (managed in ProductDB UI)</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Chip tone="brand">{head.prefix}</Chip>
            <Chip>{head.company}</Chip>
            <Chip>{head.category}</Chip>
            <Chip>{head.productId}</Chip>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{headCode}</p>
        </div>

        <div className="md:text-right">
          <p className="text-sm font-semibold">Variants / series</p>
          <div className="mt-2 flex flex-wrap gap-2 md:justify-end">
            <Chip>{parsed.variantOrSeries || '0000'}</Chip>
            {parsed.version && <Chip>{`v${parsed.version}`}</Chip>}
            <Chip>{parsed.checksum || '—'}</Chip>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Losse varianten, batches en serienummers voeg je toe op de tab Variants / Series; grote aantallen via de API.
          </p>
        </div>
      </div>
    </div>
  )
}
