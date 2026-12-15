'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { clsx } from 'clsx'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

import { BrandMark } from '@/components/brand/BrandMark'
import { navItems } from '@/components/shell/nav'

export function Sidebar({
  collapsed: wantCollapsed,
  onToggle,
  mobileOpen = false,
  onClose,
}: {
  collapsed: boolean
  onToggle: () => void
  /** Phones: the sidebar is a drawer, open or closed. */
  mobileOpen?: boolean
  onClose?: () => void
}) {
  const pathname = usePathname()
  const isDesktop = useIsDesktop()
  // The narrow icon rail only exists on wider screens; the phone drawer always shows labels.
  const collapsed = wantCollapsed && isDesktop

  return (
    <>
    {mobileOpen && (
      <div className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm md:hidden" onClick={onClose} aria-hidden="true" />
    )}
    <aside
      className={clsx(
        'fixed inset-y-0 left-0 z-50 h-screen w-[280px] border-r border-slate-200/70 bg-white backdrop-blur transition-transform duration-200 dark:border-slate-800/70 dark:bg-slate-950',
        mobileOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full',
        'md:sticky md:top-0 md:z-auto md:translate-x-0 md:bg-white/70 md:shadow-none md:transition-all md:dark:bg-slate-950/40',
        collapsed ? 'md:w-[76px]' : 'md:w-[280px]'
      )}
    >
      <div className={clsx('flex h-full flex-col', collapsed ? 'px-3' : 'px-4')}>
        <div className={clsx('flex items-center justify-between py-5', collapsed ? 'gap-2' : 'gap-3')}>
          <BrandMark collapsed={collapsed} />
          <button
            onClick={onToggle}
            className={clsx(
              'hidden items-center justify-center rounded-xl2 border border-slate-200/70 bg-white px-2 py-2 text-slate-600 shadow-sm hover:bg-slate-50 dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-200 dark:hover:bg-slate-900/50 md:inline-flex'
            )}
            aria-label="Toggle sidebar"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
          <button
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-xl2 border border-slate-200/70 bg-white px-2 py-2 text-slate-600 shadow-sm dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-200 md:hidden"
            aria-label="Menu sluiten"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto">
          {navItems.map(({ href, label, icon: Icon }) => {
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

        <div className={clsx('py-4', collapsed ? 'px-0' : 'px-1')}>
          <div className="surface p-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl2 bg-brand-100 text-brand-700 dark:bg-slate-900/70 dark:text-brand-200" />
              {!collapsed && (
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">ProductDB</p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">OSPI dashboard</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </aside>
    </>
  )
}

/** True from Tailwind's md breakpoint (768px) up. */
function useIsDesktop() {
  const [desktop, setDesktop] = React.useState(true)
  React.useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const update = () => setDesktop(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  return desktop
}
