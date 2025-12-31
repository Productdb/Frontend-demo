'use client'

import * as React from 'react'

export type SupportMode = {
  enabled: boolean
  tenantId: string
  tenantName: string
  reason: string
  actingUserId?: string
}

const STORAGE_KEY = 'pdb:support-mode'

type Ctx = {
  mode: SupportMode | null
  start: (next: Omit<SupportMode, 'enabled'>) => void
  stop: () => void
  updateReason: (reason: string) => void
}

const SupportModeContext = React.createContext<Ctx | null>(null)

export function SupportModeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = React.useState<SupportMode | null>(null)

  // Load once
  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw) as SupportMode
      if (parsed && parsed.enabled) setMode(parsed)
    } catch {
      // ignore
    }
  }, [])

  const persist = (m: SupportMode | null) => {
    try {
      if (!m) {
        window.localStorage.removeItem(STORAGE_KEY)
      } else {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(m))
      }
    } catch {
      // ignore
    }
  }

  const start = (next: Omit<SupportMode, 'enabled'>) => {
    const reason = (next.reason || '').trim()
    if (!reason) {
      throw new Error('Support Mode requires a reason')
    }
    const m: SupportMode = { ...next, enabled: true }
    setMode(m)
    persist(m)
  }

  const stop = () => {
    setMode(null)
    persist(null)
  }

  const updateReason = (reason: string) => {
    const r = (reason || '').trim()
    if (!r) return
    setMode(prev => {
      if (!prev) return prev
      const m = { ...prev, reason: r }
      persist(m)
      return m
    })
  }

  return (
    <SupportModeContext.Provider value={{ mode, start, stop, updateReason }}>
      {children}
    </SupportModeContext.Provider>
  )
}

export function useSupportMode() {
  const ctx = React.useContext(SupportModeContext)
  if (!ctx) throw new Error('useSupportMode must be used within SupportModeProvider')
  return ctx
}
