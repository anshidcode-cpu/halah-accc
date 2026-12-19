'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Plus, Wallet, FileSpreadsheet } from 'lucide-react'

export function Topbar() {
  const pathname = usePathname()
  if (pathname === '/login') return null

  return (
    <header className="h-14 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-6 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-50 text-brand-700 font-semibold border border-brand-200/80">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" />
          Live Ledger
        </span>
        <span className="hidden md:inline text-slate-400">
          Sales, Profit, Collections &amp; Payables tracked independently
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Link
          href="/bookings?new=1"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-all shadow-sm"
        >
          <Plus className="w-3.5 h-3.5 text-brand-400" />
          New Booking
        </Link>
        <Link
          href="/finance?tab=receipts"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-semibold transition-colors"
        >
          <Wallet className="w-3.5 h-3.5 text-slate-500" />
          Record Receipt
        </Link>
        <Link
          href="/reports"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-slate-500" />
          P&amp;L
        </Link>
      </div>
    </header>
  )
}
