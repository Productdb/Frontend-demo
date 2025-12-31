import './globals.css'
import type { Metadata } from 'next'
import { ThemeProvider } from '@/components/theme/ThemeProvider'
import { SupportModeProvider } from '@/components/support/SupportContext'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'ProductDB Dashboard',
  description: 'ProductDB dashboard UI for the OSPI ecosystem',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="nl" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <SupportModeProvider>{children}</SupportModeProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
