import { Suspense } from 'react'
import { AdminEnterClient } from './AdminEnterClient'

export default function AdminEnterPage() {
  // `useSearchParams()` is used inside a client component.
  // Wrapping it in <Suspense> avoids the Next.js CSR bailout prerender error.
  return (
    <Suspense fallback={<div className="mx-auto max-w-lg">Loading…</div>}>
      <AdminEnterClient />
    </Suspense>
  )
}
