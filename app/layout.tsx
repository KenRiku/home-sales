import type { Metadata } from 'next'
import './globals.css'
import { AuthSessionProvider } from '@/components/layout/session-provider'
import { ToastProvider } from '@/components/ui/toast'
import { Navbar } from '@/components/layout/navbar'

export const metadata: Metadata = {
  title: 'OpenClose — Sell Your Home, Keep the Commission',
  description: 'AI-powered FSBO platform. Price, market, and close your home sale without an agent. Save $15K–$25K in commissions.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <AuthSessionProvider>
          <ToastProvider>
            <Navbar />
            <main>{children}</main>
          </ToastProvider>
        </AuthSessionProvider>
      </body>
    </html>
  )
}
