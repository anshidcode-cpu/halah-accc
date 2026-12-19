import Link from 'next/link'
import {
  TrendingUp,
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
  Plane,
  TrainFront,
  Bus,
  FileCheck2,
  Palmtree,
  MoonStar,
  Plus,
  ArrowRight,
} from 'lucide-react'
import { getDashboardData } from '@/lib/dashboard-queries'
import { formatCurrency, formatDate } from '@/lib/format'

export const dynamic = 'force-dynamic'

const SERVICE_META: Record<
  string,
  { label: string; icon: typeof Plane; badge: string; bar: string }
> = {
  TICKET: {
    label: 'Flight Tickets',
    icon: Plane,
    badge: 'text-sky-600 bg-sky-50 border-sky-200/70',
    bar: 'bg-sky-500',
  },
  TRAIN: {
    label: 'Train Tickets',
    icon: TrainFront,
    badge: 'text-cyan-600 bg-cyan-50 border-cyan-200/70',
    bar: 'bg-cyan-500',
  },
  BUS: {
    label: 'Bus Tickets',
    icon: Bus,
    badge: 'text-orange-600 bg-orange-50 border-orange-200/70',
    bar: 'bg-orange-500',
  },
  VISA: {
    label: 'Visa Services',
    icon: FileCheck2,
    badge: 'text-violet-600 bg-violet-50 border-violet-200/70',
    bar: 'bg-violet-500',
  },
  HOLIDAY: {
    label: 'Holiday Packages',
    icon: Palmtree,
    badge: 'text-amber-600 bg-amber-50 border-amber-200/70',
    bar: 'bg-amber-500',
  },
  UMRAH: {
    label: 'Umrah Operations',
    icon: MoonStar,
    badge: 'text-brand-600 bg-brand-50 border-brand-200/70',
    bar: 'bg-brand-500',
  },
}

export default async function DashboardPage() {
  const { kpis, accountBalances, serviceBreakdown, recentBookings, recentReceipts } =
    await getDashboardData()

  const maxServiceSales = Math.max(
    1,
    ...serviceBreakdown.map((s) => s.sales)
  )

  return (
    <div className="space-y-7">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Owner Financial &amp; Operations Overview
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Real-time separation of sales, genuine profit, customer collections, payables, and cash balances.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/bookings?new=1"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-teal-600 hover:from-brand-700 hover:to-teal-700 text-white text-xs font-semibold shadow-sm shadow-brand-600/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            Fast Booking Entry
          </Link>
          <Link
            href="/reports"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200/90 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-card transition-colors"
          >
            Full P&amp;L Statement
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          </Link>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <KpiCard
          title="Total Sales (Invoiced)"
          value={formatCurrency(kpis.totalSales)}
          subtitle={`${kpis.bookingCount} active bookings`}
          icon={Receipt}
          accent="bg-slate-100 text-slate-700"
          topBorder="border-t-slate-700"
          href="/bookings"
        />
        <KpiCard
          title="Gross Profit"
          value={formatCurrency(kpis.grossProfit)}
          subtitle={`Cost: ${formatCurrency(kpis.totalSupplierCost)}`}
          icon={TrendingUp}
          accent="bg-brand-50 text-brand-700"
          topBorder="border-t-brand-500"
          href="/reports"
        />
        <KpiCard
          title="Net Profit (After OpEx)"
          value={formatCurrency(kpis.netProfit)}
          subtitle={`OpEx: ${formatCurrency(kpis.operatingExpenses)}`}
          icon={TrendingUp}
          accent={
            kpis.netProfit >= 0
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-rose-50 text-rose-700'
          }
          topBorder={
            kpis.netProfit >= 0 ? 'border-t-emerald-500' : 'border-t-rose-500'
          }
          href="/reports"
        />
        <KpiCard
          title="Customer Collected"
          value={formatCurrency(kpis.totalCollected)}
          subtitle={`Receivable: ${formatCurrency(kpis.customerReceivables)}`}
          icon={ArrowDownLeft}
          accent="bg-sky-50 text-sky-700"
          topBorder="border-t-sky-500"
          href="/finance?tab=receipts"
        />
        <KpiCard
          title="Supplier Payables"
          value={formatCurrency(kpis.supplierPayables)}
          subtitle={`Paid: ${formatCurrency(kpis.totalPaidToSuppliers)}`}
          icon={ArrowUpRight}
          accent="bg-amber-50 text-amber-700"
          topBorder="border-t-amber-500"
          href="/finance?tab=suppliers"
        />
      </div>

      {/* Service Performance + Cash Balances */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-900 text-sm">
                Service-wise Revenue &amp; Margin
              </h2>
              <p className="text-xs text-slate-400">
                Profitability comparison across Visa, Ticketing, Holiday &amp; Umrah
              </p>
            </div>
            <Link
              href="/reports"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              Drill down &rarr;
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="grid-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th className="text-right">Bookings</th>
                  <th className="text-right">Sales</th>
                  <th className="text-right">Cost</th>
                  <th className="text-right">Gross Profit</th>
                  <th className="w-32">Share / Margin</th>
                </tr>
              </thead>
              <tbody>
                {serviceBreakdown.map((row) => {
                  const meta = SERVICE_META[row.serviceType]
                  const Icon = meta.icon
                  const sharePct = Math.round((row.sales / maxServiceSales) * 100)
                  return (
                    <tr key={row.serviceType}>
                      <td>
                        <Link
                          href={`/bookings?service=${row.serviceType}`}
                          className="flex items-center gap-3 font-semibold text-slate-800 hover:text-brand-600"
                        >
                          <span className={`p-2 rounded-xl border ${meta.badge}`}>
                            <Icon className="w-4 h-4" />
                          </span>
                          <span className="text-xs">{meta.label}</span>
                        </Link>
                      </td>
                      <td className="text-right font-mono tabular-nums text-xs text-slate-600">
                        {row.count}
                      </td>
                      <td className="text-right font-mono tabular-nums text-xs font-semibold text-slate-900">
                        {formatCurrency(row.sales)}
                      </td>
                      <td className="text-right font-mono tabular-nums text-xs text-slate-500">
                        {formatCurrency(row.cost)}
                      </td>
                      <td className="text-right font-mono tabular-nums text-xs font-bold text-brand-700">
                        {formatCurrency(row.profit)}
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${meta.bar}`}
                              style={{ width: `${row.sales > 0 ? Math.max(8, sharePct) : 0}%` }}
                            />
                          </div>
                          <span className="font-mono tabular-nums text-[11px] text-slate-500 w-11 text-right">
                            {row.margin.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Cash & Bank Balances */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
              <Wallet className="w-4 h-4 text-brand-600" />
              Cash &amp; Bank Accounts
            </h2>
            <Link
              href="/finance?tab=cashbook"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              Cashbook &rarr;
            </Link>
          </div>
          <div className="p-5 space-y-3 flex-1">
            {accountBalances.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center">
                <p className="text-xs text-slate-500">
                  No cash or bank transactions recorded yet.
                </p>
                <Link
                  href="/finance?tab=receipts"
                  className="inline-block mt-2 text-xs font-semibold text-brand-600"
                >
                  + Record first receipt
                </Link>
              </div>
            ) : (
              accountBalances.map((acc) => (
                <div
                  key={acc.account}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/60"
                >
                  <span className="text-xs font-semibold text-slate-700">
                    {acc.account}
                  </span>
                  <span
                    className={`font-mono tabular-nums text-sm font-bold ${
                      acc.balance >= 0 ? 'text-slate-900' : 'text-rose-600'
                    }`}
                  >
                    {formatCurrency(acc.balance)}
                  </span>
                </div>
              ))
            )}
          </div>
          <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              Open Marketing Leads:{' '}
              <strong className="text-slate-800">{kpis.openLeadsCount}</strong>
            </span>
            <Link href="/marketing" className="text-brand-600 font-semibold">
              Pipeline &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Bookings & Recent Collections */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 text-sm">Recent Bookings</h2>
            <Link
              href="/bookings"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              Open Fast-Entry Grid &rarr;
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="grid-table">
              <thead>
                <tr>
                  <th>Ref</th>
                  <th>Service</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th className="text-right">Invoice</th>
                  <th className="text-right">Profit</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((b) => (
                  <tr key={b.id}>
                    <td className="font-mono text-xs font-semibold text-slate-900">
                      {b.bookingRef}
                    </td>
                    <td>
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700">
                        {b.serviceType}
                      </span>
                    </td>
                    <td className="font-medium text-xs text-slate-800">
                      {b.customer.name}
                    </td>
                    <td className="text-xs text-slate-500">
                      {formatDate(b.bookingDate)}
                    </td>
                    <td className="text-right font-mono tabular-nums text-xs">
                      {formatCurrency(b.totalInvoice)}
                    </td>
                    <td className="text-right font-mono tabular-nums text-xs font-semibold text-brand-700">
                      {formatCurrency(b.grossProfit)}
                    </td>
                    <td>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-brand-50 text-brand-700 border border-brand-200/70">
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {recentBookings.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-xs text-slate-500">
                      No bookings yet. Click &ldquo;Fast Booking Entry&rdquo; to create your first booking.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 text-sm">Recent Collections</h2>
            <Link
              href="/finance?tab=receipts"
              className="text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              All Receipts &rarr;
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentReceipts.map((r) => (
              <div
                key={r.id}
                className="px-5 py-3.5 flex items-center justify-between hover:bg-slate-50/70 transition-colors"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-800">
                    {r.customer.name}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {r.receiptNo} • {r.paymentMethod} ({r.account})
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono tabular-nums text-xs font-bold text-sky-700">
                    +{formatCurrency(r.amount)}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {formatDate(r.receiptDate)}
                  </div>
                </div>
              </div>
            ))}
            {recentReceipts.length === 0 && (
              <div className="p-6 text-center text-xs text-slate-500">
                No receipts recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function KpiCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent,
  topBorder,
  href,
}: {
  title: string
  value: string
  subtitle: string
  icon: typeof TrendingUp
  accent: string
  topBorder: string
  href: string
}) {
  return (
    <Link
      href={href}
      className={`bg-white rounded-2xl border border-slate-200/80 border-t-4 ${topBorder} p-4 shadow-card hover:shadow-elevated hover:-translate-y-0.5 transition-all flex flex-col justify-between`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
          {title}
        </span>
        <span className={`p-1.5 rounded-xl ${accent}`}>
          <Icon className="w-4 h-4" />
        </span>
      </div>
      <div className="mt-3">
        <div className="text-xl font-bold font-mono tabular-nums text-slate-900 tracking-tight">
          {value}
        </div>
        <div className="text-[11px] text-slate-500 mt-1">{subtitle}</div>
      </div>
    </Link>
  )
}
