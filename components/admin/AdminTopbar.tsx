'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, Search, Bell, Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'

export function AdminTopbar({ onToggleSidebar }: { onToggleSidebar: () => void }) {
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()

  const title = React.useMemo(() => {
    if (pathname === '/admin') return 'Admin overview'
    if (pathname?.startsWith('/admin/tenants')) return 'Tenants'
    if (pathname?.startsWith('/admin/users')) return 'Users'
    if (pathname?.startsWith('/admin/support')) return 'Support'
    if (pathname?.startsWith('/admin/audit')) return 'Audit & security'
    if (pathname?.startsWith('/admin/ops')) return 'Ops'
    if (pathname?.startsWith('/admin/config')) return 'Config'
    if (pathname?.startsWith('/admin/enter')) return 'Admin access'
    return 'Admin'
  }, [pathname])

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/70 backdrop-blur dark:border-slate-800/70 dark:bg-slate-950/40">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-4 py-4 md:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="inline-flex items-center justify-center rounded-xl2 border border-slate-200/70 bg-white px-2.5 py-2 text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-100 dark:hover:bg-slate-900/60 md:hidden"
            aria-label="Toggle sidebar"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div>
            <h1 className="text-base font-semibold tracking-tight md:text-lg">{title}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">ProductDB platformbeheer</p>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-end gap-3">
          <div className="hidden max-w-[520px] flex-1 md:block">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                placeholder="Zoek tenant, user, OSPI-code, UUID…"
                className="w-full rounded-xl2 border border-slate-200/70 bg-white/70 px-10 py-2.5 text-sm outline-none ring-0 placeholder:text-slate-400 focus:border-brand-300 focus:bg-white focus:shadow-sm dark:border-slate-800/70 dark:bg-slate-900/30 dark:focus:border-brand-400"
              />
            </div>
          </div>

          <button
            className="inline-flex items-center justify-center rounded-xl2 border border-slate-200/70 bg-white/70 px-2.5 py-2 text-slate-700 shadow-sm hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-100"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
          </button>

          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="inline-flex items-center justify-center rounded-xl2 border border-slate-200/70 bg-white/70 px-2.5 py-2 text-slate-700 shadow-sm hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-100"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-100"
          >
            <span className="h-7 w-7 rounded-xl2 bg-brand-100 text-brand-700 dark:bg-slate-900/70 dark:text-brand-200" />
            <span className="hidden md:inline">Naar app</span>
          </Link>
        </div>
      </div>
    </header>
  )
}
