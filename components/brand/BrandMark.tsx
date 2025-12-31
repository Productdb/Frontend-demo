'use client'

import { useTheme } from 'next-themes'
import { clsx } from 'clsx'

export function BrandMark({ collapsed }: { collapsed: boolean }) {
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'

  const full = isDark ? '/brand/logo-dark.svg' : '/brand/logo-light.svg'
  const mini = isDark ? '/brand/logo-mini-dark.svg' : '/brand/logo-mini.svg'

  return (
    <div className={clsx('flex items-center gap-3', collapsed ? 'justify-center' : '')}>
      <img
        src={collapsed ? mini : full}
        alt="ProductDB"
        className={clsx(collapsed ? 'h-9 w-9' : 'h-8 w-auto')}
      />
      {!collapsed && (
        <div className="leading-tight">
          <p className="text-sm font-bold tracking-tight">ProductDB</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Open OSPI dashboard</p>
        </div>
      )}
    </div>
  )
}
