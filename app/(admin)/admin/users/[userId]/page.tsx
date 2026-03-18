import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageHeader } from '@/components/layout/PageHeader'
import { adminUsers } from '@/lib/mock/admin/users'
import { AdminPanel } from '@/components/admin/panels/AdminPanel'

export const dynamic = 'force-dynamic'

export default async function UserDetailPage({
  params,
}: {
  params: Promise<{ userId: string }>
}) {
  const { userId } = await params
  const user = adminUsers.find(u => u.id === userId)
  if (!user) return notFound()

  return (
    <div className="space-y-6">
      <PageHeader
        title={user.name}
        subtitle={`${user.email} · ${user.tenantName}`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/admin/users"
              className="inline-flex h-10 items-center justify-center rounded-xl2 border border-slate-200/70 bg-white/70 px-3 text-sm font-medium text-slate-700 hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-100"
            >
              Back to users
            </Link>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <AdminPanel title="Account" subtitle="Status & security">
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Status</span>
              <span className="font-medium">{user.status}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">MFA</span>
              <span className="font-medium">{user.mfa}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Last login</span>
              <span className="font-medium">{user.lastLogin}</span>
            </div>
          </div>

          <div className="mt-4 grid gap-2">
            <button className="inline-flex h-10 items-center justify-center rounded-xl2 border border-slate-200/70 bg-white/70 px-3 text-sm font-semibold text-slate-700 hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-100">
              Reset MFA (demo)
            </button>
            <button className="inline-flex h-10 items-center justify-center rounded-xl2 border border-slate-200/70 bg-white/70 px-3 text-sm font-semibold text-slate-700 hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-100">
              Force logout (demo)
            </button>
          </div>
        </AdminPanel>

        <AdminPanel title="Roles" subtitle="RBAC snapshot">
          <div className="flex flex-wrap gap-2">
            {user.roles.map(r => (
              <span key={r} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-900/60 dark:text-slate-100">
                {r}
              </span>
            ))}
          </div>
        </AdminPanel>

        <AdminPanel title="Support" subtitle="Impersonation (demo)">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            In MVP kan je hier een read-only "support mode" starten. Later vervang je dit door echte impersonation met audit.
          </p>

          <div className="mt-4 grid gap-2">
            <button className="inline-flex h-10 items-center justify-center rounded-xl2 bg-brand-600 px-3 text-sm font-semibold text-white hover:bg-brand-700">
              Start support mode
            </button>
            <button className="inline-flex h-10 items-center justify-center rounded-xl2 border border-slate-200/70 bg-white/70 px-3 text-sm font-semibold text-slate-700 hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-100">
              Stop support mode
            </button>
          </div>
        </AdminPanel>
      </div>
    </div>
  )
}
