'use client'

import * as React from 'react'
import { useTheme } from 'next-themes'

export function Logo({ compact }: { compact?: boolean }) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  const src = compact
    ? (isDark ? '/brand/logo-mini-dark.svg' : '/brand/logo-mini.svg')
    : (isDark ? '/brand/logo-dark.svg' : '/brand/logo-light.svg')

  return (
    <div className="flex items-center gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="ProductDB" className={compact ? 'h-9 w-9' : 'h-9'} />
    </div>
  )
}
