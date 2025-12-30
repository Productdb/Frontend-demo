import Link from 'next/link'

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="mx-auto flex min-h-screen max-w-[1100px] items-center px-4 md:px-6">
        <div className="grid w-full gap-8 md:grid-cols-2">
          <div className="hidden md:block">
            <div className="surface p-8">
              <img src="/brand/logo-light.svg" alt="ProductDB" className="h-8 w-auto dark:hidden" />
              <img src="/brand/logo-dark.svg" alt="ProductDB" className="hidden h-8 w-auto dark:block" />
              <h1 className="mt-6 text-3xl font-semibold tracking-tight">ProductDB Dashboard</h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Open OSPI dashboard (MVP) — productdata, kwaliteit en compliance.
              </p>
            </div>
          </div>

          <div className="surface p-8">
            <h2 className="text-xl font-semibold">Login</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Demo login (nog geen echte auth).</p>
            <div className="mt-6 space-y-3">
              <input className="w-full rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2.5 text-sm outline-none dark:border-slate-800/70 dark:bg-slate-900/30" placeholder="Email" />
              <input className="w-full rounded-xl2 border border-slate-200/70 bg-white/70 px-3 py-2.5 text-sm outline-none dark:border-slate-800/70 dark:bg-slate-900/30" placeholder="Password" type="password" />
              <Link href="/dashboard" className="inline-flex w-full justify-center rounded-xl2 bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700">
                Ga naar dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
