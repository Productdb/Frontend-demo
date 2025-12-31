import Link from 'next/link'
import type { ReactNode } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { adminUsers } from '@/lib/mock/admin/users'
import { clsx } from 'clsx'

function Pill({ tone, children }: { tone: 'good' | 'warn' | 'bad'; children: ReactNode }) {
  return (
    <span
      className={clsx(
        'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold',
        tone === 'good' && 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200',
        tone === 'warn' && 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-200',
        tone === 'bad' && 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-200'
      )}
    >
      {children}
    </span>
  )
}

export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Users" subtitle="Platformbrede gebruikers & security acties" />

      <div className="surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200/70 bg-slate-50/60 text-left text-xs font-semibold text-slate-500 dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Tenant</th>
                <th className="px-4 py-3">Roles</th>
                <th className="px-4 py-3">MFA</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Last login</th>
              </tr>
            </thead>
            <tbody>
              {adminUsers.map(u => (
                <tr key={u.id} className="border-b border-slate-200/60 last:border-0 dark:border-slate-800/60">
                  <td className="px-4 py-3">
                    <Link href={`/admin/users/${u.id}`} className="font-semibold text-slate-900 hover:underline dark:text-slate-100">
                      {u.name}
                    </Link>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{u.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-slate-800 dark:text-slate-200">{u.tenantName}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {u.roles.map(r => (
                        <span key={r} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-900/60 dark:text-slate-200">
                          {r}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">{u.mfa === 'enabled' ? <Pill tone="good">Enabled</Pill> : <Pill tone="warn">Disabled</Pill>}</td>
                  <td className="px-4 py-3">
                    {u.status === 'active' && <Pill tone="good">Active</Pill>}
                    {u.status === 'invited' && <Pill tone="warn">Invited</Pill>}
                    {u.status === 'locked' && <Pill tone="bad">Locked</Pill>}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{u.lastLogin}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
