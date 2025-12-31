'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { clsx } from 'clsx'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { BrandMark } from '@/components/brand/BrandMark'
import { adminNavItems } from '@/components/admin/adminNav'

export function AdminSidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean
  onToggle: () => void
}) {
  const pathname = usePathname()

  return (
    <aside
      className={clsx(
        'sticky top-0 h-screen border-r border-slate-200/70 bg-white/70 backdrop-blur dark:border-slate-800/70 dark:bg-slate-950/40',
        'transition-all duration-200',
        collapsed ? 'w-[76px]' : 'w-[280px]'
      )}
    >
      <div className={clsx('flex h-full flex-col', collapsed ? 'px-3' : 'px-4')}>
        {/* Header */}
        <div className={clsx('py-5', collapsed ? 'flex items-center justify-center' : 'flex items-center justify-start')}>
          {/* Logo toggles sidebar */}
          <button
            type="button"
            onClick={onToggle}
            className={clsx(
              'group flex items-center rounded-xl2 transition-colors',
              'hover:bg-slate-100/70 dark:hover:bg-slate-900/40',
              collapsed ? 'h-12 w-12 justify-center' : 'h-12 w-full px-2'
            )}
            aria-label={collapsed ? 'Expand admin sidebar' : 'Collapse admin sidebar'}
          >
            <div className={clsx('flex items-center gap-3', collapsed && 'justify-center')}>
              <BrandMark collapsed={collapsed} />
              {!collapsed && (
                <span className="inline-flex rounded-full bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white dark:bg-white dark:text-slate-900">
                  ADMIN
                </span>
              )}
            </div>
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1">
          {adminNavItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname?.startsWith(href + '/')
            return (
              <Link
                key={href}
                href={href}
                className={clsx(
                  'group flex items-center gap-3 rounded-xl2 px-3 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-brand-50 text-brand-700 dark:bg-slate-900/60 dark:text-brand-200'
                    : 'text-slate-700 hover:bg-slate-100/70 dark:text-slate-200 dark:hover:bg-slate-900/40'
                )}
              >
                <span
                  className={clsx(
                    'flex h-9 w-9 items-center justify-center rounded-xl2 transition-colors',
                    active
                      ? 'bg-brand-100 text-brand-700 dark:bg-slate-900/80 dark:text-brand-200'
                      : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200/70 dark:bg-slate-900/60 dark:text-slate-300 dark:group-hover:bg-slate-900'
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
                {!collapsed && <span className="truncate">{label}</span>}
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <div className={clsx('pt-2', collapsed ? 'px-0' : 'px-1')}>
          <div className="surface p-3">
            <div className={clsx('flex items-center gap-3', collapsed && 'justify-center')}>
              <div className="h-10 w-10 rounded-xl2 bg-slate-900/10 text-slate-900 dark:bg-white/10 dark:text-white" />
              {!collapsed && (
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">Platform beheer</p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">Support & governance</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className={clsx('pt-3 pb-4', collapsed ? 'px-0' : 'px-1')}>
          <button
            onClick={onToggle}
            className={clsx(
              'flex w-full items-center justify-center rounded-xl2 border border-slate-200/70 bg-white px-2 py-2 text-slate-600 shadow-sm hover:bg-slate-50 dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-200 dark:hover:bg-slate-900/50',
              collapsed ? 'h-12' : 'h-11'
            )}
            aria-label="Toggle admin sidebar"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </aside>
  )
}
