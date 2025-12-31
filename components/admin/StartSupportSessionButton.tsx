'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { useSupportMode } from '@/components/support/SupportContext'

export function StartSupportSessionButton({
  tenantId,
  tenantName,
  goTo = '/products',
}: {
  tenantId: string
  tenantName: string
  goTo?: string
}) {
  const router = useRouter()
  const { start } = useSupportMode()

  const onStart = () => {
    const reason = window.prompt('Start Support Mode — reason (required):', 'Onboarding help') || ''
    if (!reason.trim()) return
    try {
      start({ tenantId, tenantName, reason: reason.trim() })
      router.push(goTo)
    } catch (e: any) {
      window.alert(e?.message || 'Could not start Support Mode')
    }
  }

  return (
    <button
      onClick={onStart}
      className="h-10 rounded-xl2 bg-brand-600 px-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
    >
      Open tenant in Support Mode
    </button>
  )
}
