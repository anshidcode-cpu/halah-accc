import type { Metadata } from 'next'
import { Suspense } from 'react'
import './globals.css'
import { Sidebar } from '@/components/Sidebar'
import { Topbar } from '@/components/Topbar'

export const metadata: Metadata = {
  title: 'HALAH Tours & Travels — Management, Operations & Accounting',
  description:
    'Travel Agency Management, Operations & Accounting Platform for Visa, Flight, Train, Bus, Holiday Packages & Umrah',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex bg-[#f8fafc] text-slate-900 font-sans">
        <Suspense fallback={<div className="w-64 shrink-0 bg-[#0b1120]" />}>
          <Sidebar />
        </Suspense>
        <div className="flex-1 flex flex-col min-w-0">
          <Topbar />
          <main className="flex-1 p-6 lg:p-8 max-w-[1600px] w-full mx-auto overflow-x-hidden">
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}
