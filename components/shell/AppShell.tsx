'use client'

import * as React from 'react'
import { Sidebar } from '@/components/shell/Sidebar'
import { Topbar } from '@/components/shell/Topbar'
import { SupportBanner } from '@/components/support/SupportBanner'

export type ShellCompany = { id: string; name: string; businessId: string }
export type ShellSession = { company: ShellCompany; companies: ShellCompany[] }

export function AppShell({ children, session }: { children: React.ReactNode; session: ShellSession }) {
  const [collapsed, setCollapsed] = React.useState(false)

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="flex">
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(v => !v)} />
        <div className="flex-1">
          <Topbar session={session} onToggleSidebar={() => setCollapsed(v => !v)} />
          <SupportBanner />
          <main className="mx-auto max-w-[1400px] px-4 py-6 md:px-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
