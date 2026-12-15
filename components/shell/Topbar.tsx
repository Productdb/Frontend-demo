'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Moon, Sun, Search, Bell, Menu, LogOut } from 'lucide-react'
import { useTheme } from 'next-themes'
import { clsx } from 'clsx'
import { logout, switchCompany } from '@/app/actions/session'
import type { ShellSession } from '@/components/shell/AppShell'

export function Topbar({ onToggleSidebar, session }: { onToggleSidebar: () => void; session: ShellSession }) {
  const { theme, setTheme } = useTheme()
  const pathname = usePathname()
  const [switching, startSwitch] = React.useTransition()
  const entityOptions = session.companies.some(c => c.id === session.company.id)
    ? session.companies
    : [session.company, ...session.companies]

  const onSwitch = (companyId: string) => {
    if (companyId === session.company.id) return
    startSwitch(() => switchCompany(companyId))
  }

  const title = React.useMemo(() => {
    if (pathname?.startsWith('/products')) return 'Producten'
    if (pathname === '/dashboard') return 'Dashboard'
    if (pathname === '/inbox') return 'Actie-inbox'
    if (pathname === '/quality') return 'Quality center'
    if (pathname === '/compliance') return 'Compliance & DPP'
    if (pathname === '/partners') return 'Partners'
    if (pathname?.startsWith('/partners/')) return 'Partner'
    if (pathname === '/documents') return 'Documenten'
    if (pathname === '/developers') return 'Developers'
    if (pathname === '/audit') return 'Audit & security'
    if (pathname === '/settings') return 'Instellingen'
    return 'ProductDB'
  }, [pathname])

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/70 backdrop-blur dark:border-slate-800/70 dark:bg-slate-950/40">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-2 px-3 py-3 md:gap-3 md:px-6 md:py-4">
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
            <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
              OSPI ecosystem dashboard (ProductDB)
            </p>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-end gap-2 md:gap-3">
          <div className="hidden max-w-[520px] flex-1 md:block">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                placeholder="Zoek OSPI-code, UUID, titel…"
                className="w-full rounded-xl2 border border-slate-200/70 bg-white/70 px-10 py-2.5 text-sm outline-none ring-0 placeholder:text-slate-400 focus:border-brand-300 focus:bg-white focus:shadow-sm dark:border-slate-800/70 dark:bg-slate-900/30 dark:focus:border-brand-400"
              />
            </div>
          </div>

          <select
            value={session.company.id}
            onChange={e => onSwitch(e.target.value)}
            disabled={switching || entityOptions.length < 2}
            className={clsx(
              'hidden rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2 text-sm shadow-sm outline-none hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 md:inline-flex'
            )}
            aria-label="Entiteit"
          >
            {entityOptions.map(o => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>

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
            href="/settings"
            className="inline-flex items-center gap-2 rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-100"
          >
            <span className="h-7 w-7 rounded-xl2 bg-brand-100 text-brand-700 dark:bg-slate-900/70 dark:text-brand-200" />
            <span className="hidden md:inline">{session.company.name}</span>
          </Link>

          <form action={logout}>
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-xl2 border border-slate-200/70 bg-white/70 px-2.5 py-2 text-slate-700 shadow-sm hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-100"
              aria-label="Afmelden"
              title="Afmelden"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </header>
  )
}
