import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageHeader } from '@/components/layout/PageHeader'
import { adminTenants } from '@/lib/mock/admin/tenants'
import { AdminPanel } from '@/components/admin/panels/AdminPanel'
import { StartSupportSessionButton } from '@/components/admin/StartSupportSessionButton'

export const dynamic = 'force-dynamic'

export default async function TenantDetailPage({
  params,
}: {
  params: Promise<{ tenantId: string }>
}) {
  const { tenantId } = await params
  const tenant = adminTenants.find(t => t.id === tenantId)
  if (!tenant) return notFound()

  return (
    <div className="space-y-6">
      <PageHeader
        title={tenant.name}
        subtitle={`Tenant ${tenant.id} · ${tenant.plan} · ${tenant.status}`}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/admin/tenants"
              className="inline-flex h-10 items-center justify-center rounded-xl2 border border-slate-200/70 bg-white/70 px-4 text-sm font-semibold text-slate-700 hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-100"
            >
              Terug
            </Link>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <AdminPanel title="Overzicht" subtitle="Basisinformatie">
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Status</dt>
              <dd className="font-semibold">{tenant.status}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Plan</dt>
              <dd className="font-semibold">{tenant.plan}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Users</dt>
              <dd className="font-semibold">{tenant.users}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Products</dt>
              <dd className="font-semibold">{tenant.products}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Created</dt>
              <dd className="font-semibold">{tenant.createdAt}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Last active</dt>
              <dd className="font-semibold">{tenant.lastActive}</dd>
            </div>
          </dl>
        </AdminPanel>

        <AdminPanel title="Support acties" subtitle="Demo tools">
          <div className="grid gap-2">
            <StartSupportSessionButton tenantId={tenant.id} tenantName={tenant.name} goTo="/products" />
            <button className="h-10 rounded-xl2 border border-slate-200/70 bg-white/70 px-3 text-sm font-semibold text-slate-700 hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-100">
              Resend invite (demo)
            </button>
            <button className="h-10 rounded-xl2 border border-slate-200/70 bg-white/70 px-3 text-sm font-semibold text-slate-700 hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-100">
              Revoke API keys (demo)
            </button>
            <button className="h-10 rounded-xl2 border border-slate-200/70 bg-white/70 px-3 text-sm font-semibold text-slate-700 hover:bg-white dark:border-slate-800/70 dark:bg-slate-900/30 dark:text-slate-100">
              Export tenant data (demo)
            </button>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Hook points: POST /admin/tenants/:id/resend-invite, /revoke-keys, /export
          </p>
        </AdminPanel>

        <AdminPanel title="Feature flags" subtitle="Per-tenant toggles (MVP placeholder)">
          <div className="space-y-2 text-sm">
            <label className="flex items-center justify-between gap-2">
              <span>Compliance / DPP</span>
              <input type="checkbox" defaultChecked className="h-4 w-4" />
            </label>
            <label className="flex items-center justify-between gap-2">
              <span>Marketing</span>
              <input type="checkbox" className="h-4 w-4" />
            </label>
            <label className="flex items-center justify-between gap-2">
              <span>AI Matching</span>
              <input type="checkbox" className="h-4 w-4" />
            </label>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Hook point: PATCH /admin/tenants/:id/feature-flags
          </p>
        </AdminPanel>
      </div>
    </div>
  )
}
