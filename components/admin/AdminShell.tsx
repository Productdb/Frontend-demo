'use client'

import * as React from 'react'
import { AdminSidebar } from '@/components/admin/AdminSidebar'
import { AdminTopbar } from '@/components/admin/AdminTopbar'
import { SupportBanner } from '@/components/support/SupportBanner'

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = React.useState(false)

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="flex">
        <AdminSidebar collapsed={collapsed} onToggle={() => setCollapsed(v => !v)} />
        <div className="flex-1">
          <AdminTopbar onToggleSidebar={() => setCollapsed(v => !v)} />
          <SupportBanner />
          <main className="mx-auto max-w-[1400px] px-4 py-6 md:px-6">{children}</main>
        </div>
      </div>
    </div>
  )
}
