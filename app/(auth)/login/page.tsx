import { LoginForm } from './LoginForm'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; expired?: string }>
}) {
  const sp = await searchParams
  const next = sp.next && sp.next.startsWith('/') && !sp.next.startsWith('//') ? sp.next : '/dashboard'
  const notice = sp.expired ? 'Je sessie is verlopen. Meld opnieuw aan.' : undefined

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
            <h2 className="text-xl font-semibold">Aanmelden</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Meld aan met je OSPI-account.</p>
            <LoginForm next={next} notice={notice} />
          </div>
        </div>
      </div>
    </div>
  )
}
