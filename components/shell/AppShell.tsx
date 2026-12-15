'use client'

import * as React from 'react'
import { usePathname } from 'next/navigation'
import { Sidebar } from '@/components/shell/Sidebar'
import { Topbar } from '@/components/shell/Topbar'
import { SupportBanner } from '@/components/support/SupportBanner'

export type ShellCompany = { id: string; name: string; businessId: string }
export type ShellSession = { company: ShellCompany; companies: ShellCompany[] }

export function AppShell({ children, session }: { children: React.ReactNode; session: ShellSession }) {
  const [collapsed, setCollapsed] = React.useState(false)
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const pathname = usePathname()
  // Phones: close the menu drawer after navigating.
  React.useEffect(() => setMobileOpen(false), [pathname])

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="flex">
        <Sidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed(v => !v)}
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
        />
        <div className="min-w-0 flex-1">
          <Topbar session={session} onToggleSidebar={() => setMobileOpen(v => !v)} />
          <SupportBanner />
          <main className="mx-auto max-w-[1400px] px-4 py-6 md:px-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
