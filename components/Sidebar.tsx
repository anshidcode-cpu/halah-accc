'use client'

import Link from 'next/link'
import { usePathname, useSearchParams, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  Plane,
  TrainFront,
  Bus,
  FileCheck2,
  Palmtree,
  MoonStar,
  TableProperties,
  Wallet,
  BarChart3,
  Megaphone,
  Database,
  Settings,
  LogOut,
} from 'lucide-react'
import { clsx } from 'clsx'

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { href: '/', label: 'Owner Dashboard', icon: LayoutDashboard },
      { href: '/bookings', label: 'All Bookings Grid', icon: TableProperties },
    ],
  },
  {
    label: 'Travel Services',
    items: [
      { href: '/bookings?service=TICKET', label: 'Flight Tickets', icon: Plane },
      { href: '/bookings?service=TRAIN', label: 'Train Tickets', icon: TrainFront },
      { href: '/bookings?service=BUS', label: 'Bus Tickets', icon: Bus },
      { href: '/bookings?service=VISA', label: 'Visa Services', icon: FileCheck2 },
      { href: '/bookings?service=HOLIDAY', label: 'Holiday Packages', icon: Palmtree },
      { href: '/bookings?service=UMRAH', label: 'Umrah Operations', icon: MoonStar },
    ],
  },
  {
    label: 'Accounting & Growth',
    items: [
      { href: '/finance', label: 'Finance & Cashbook', icon: Wallet },
      { href: '/reports', label: 'Reports & P&L', icon: BarChart3 },
      { href: '/marketing', label: 'Leads & Campaigns', icon: Megaphone },
    ],
  },
  {
    label: 'System',
    items: [
      { href: '/master-data', label: 'CRM & Master Data', icon: Database },
      { href: '/settings', label: 'Settings & Audit', icon: Settings },
    ],
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()
  const currentService = searchParams.get('service')

  if (pathname === '/login') return null

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  return (
    <aside className="w-64 shrink-0 bg-[#0b1120] text-slate-300 flex flex-col min-h-screen border-r border-slate-800/80">
      {/* Brand / Logo Slot */}
      <div className="px-4 py-4 border-b border-slate-800/80 flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-white p-1 flex items-center justify-center shadow-md shrink-0 overflow-hidden">
          <img
            src="/halah-logo.png"
            alt="HALAH Tours & Travels"
            className="w-full h-full object-contain"
          />
        </div>
        <div className="min-w-0">
          <div className="font-bold text-sm tracking-tight text-white truncate">
            HALAH Tours &amp; Travels
          </div>
          <div className="text-[10px] text-brand-400 tracking-wide truncate">
            Global • Adventure • Service
          </div>
        </div>
      </div>

      {/* Grouped Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon
                const [baseHref, query] = item.href.split('?')
                const targetService = query?.startsWith('service=')
                  ? query.split('=')[1]
                  : null

                const isActive = targetService
                  ? pathname === '/bookings' && currentService === targetService
                  : pathname === baseHref && (!currentService || baseHref !== '/bookings')

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={clsx(
                      'flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium transition-all',
                      isActive
                        ? 'bg-gradient-to-r from-brand-600/90 to-brand-500/80 text-white shadow-sm shadow-brand-900/30'
                        : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                    )}
                  >
                    <Icon
                      className={clsx(
                        'w-4 h-4 shrink-0',
                        isActive ? 'text-white' : 'text-slate-400'
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User Footer */}
      <div className="p-3 m-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-xs font-bold text-brand-400 shrink-0">
            AN
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-200 truncate">
              Anshid (Owner)
            </div>
            <div className="text-[10px] text-slate-400">
              OWNER • Base INR
            </div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          title="Sign Out"
          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors shrink-0"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  )
}
