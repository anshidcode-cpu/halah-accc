import Link from 'next/link'
import { subDays, startOfMonth, endOfMonth, subMonths, format } from 'date-fns'
import { prisma } from '@/lib/prisma'
import { getDashboardData } from '@/lib/dashboard-queries'
import { formatCurrency } from '@/lib/format'
import { roundCurrency } from '@/lib/finance'

export const dynamic = 'force-dynamic'

function resolveDateRange(searchParams: {
  preset?: string
  from?: string
  to?: string
}) {
  const now = new Date()
  const preset = searchParams.preset

  if (preset === '10d') {
    const from = subDays(now, 9)
    from.setHours(0, 0, 0, 0)
    const to = new Date(now)
    to.setHours(23, 59, 59, 999)
    return { preset: '10d', from, to, label: 'Last 10 Days' }
  }
  if (preset === 'this_month') {
    const from = startOfMonth(now)
    const to = endOfMonth(now)
    return { preset: 'this_month', from, to, label: 'This Month' }
  }
  if (preset === 'last_month') {
    const prev = subMonths(now, 1)
    const from = startOfMonth(prev)
    const to = endOfMonth(prev)
    return { preset: 'last_month', from, to, label: 'Last Month' }
  }
  if (searchParams.from || searchParams.to) {
    const from = searchParams.from ? new Date(searchParams.from) : undefined
    if (from) from.setHours(0, 0, 0, 0)
    const to = searchParams.to ? new Date(searchParams.to) : undefined
    if (to) to.setHours(23, 59, 59, 999)
    return { preset: 'custom', from, to, label: 'Custom Range' }
  }
  return { preset: 'all', from: undefined, to: undefined, label: 'All Time' }
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: { preset?: string; from?: string; to?: string }
}) {
  const range = resolveDateRange(searchParams)

  const [{ kpis, serviceBreakdown }, expenses] = await Promise.all([
    getDashboardData(
      range.from || range.to ? { from: range.from, to: range.to } : undefined
    ),
    prisma.expense.findMany({
      where:
        range.from || range.to
          ? {
              expenseDate: {
                ...(range.from ? { gte: range.from } : {}),
                ...(range.to ? { lte: range.to } : {}),
              },
            }
          : undefined,
    }),
  ])

  const expensesByCategory = new Map<string, number>()
  for (const e of expenses) {
    expensesByCategory.set(
      e.category,
      roundCurrency((expensesByCategory.get(e.category) ?? 0) + e.amount)
    )
  }

  const fromInput = range.from ? format(range.from, 'yyyy-MM-dd') : ''
  const toInput = range.to ? format(range.to, 'yyyy-MM-dd') : ''

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Profit &amp; Loss &amp; Management Reports
          </h1>
          <p className="text-sm text-slate-500">
            Showing: <strong className="text-slate-800">{range.label}</strong>
            {fromInput && toInput ? ` (${fromInput} to ${toInput})` : ''}
          </p>
        </div>

        {/* Date Presets & Custom Range */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'All Time', href: '/reports' },
            { id: '10d', label: 'Last 10 Days', href: '/reports?preset=10d' },
            {
              id: 'this_month',
              label: 'This Month',
              href: '/reports?preset=this_month',
            },
            {
              id: 'last_month',
              label: 'Last Month',
              href: '/reports?preset=last_month',
            },
          ].map((p) => (
            <Link
              key={p.id}
              href={p.href}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                range.preset === p.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {p.label}
            </Link>
          ))}

          <form
            method="GET"
            action="/reports"
            className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2.5 py-1"
          >
            <input
              type="date"
              name="from"
              defaultValue={fromInput}
              className="text-xs text-slate-700 focus:outline-none"
            />
            <span className="text-xs text-slate-400">to</span>
            <input
              type="date"
              name="to"
              defaultValue={toInput}
              className="text-xs text-slate-700 focus:outline-none"
            />
            <button
              type="submit"
              className="px-2.5 py-1 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-[11px] font-semibold"
            >
              Apply
            </button>
          </form>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profit & Loss Statement */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 font-semibold text-slate-900">
            Profit &amp; Loss Statement (P&amp;L)
          </div>
          <div className="p-5 space-y-3 text-sm">
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="font-medium text-slate-700">
                Total Booking Revenue (Sales)
              </span>
              <span className="font-mono font-semibold">
                {formatCurrency(kpis.totalSales)}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100 text-slate-600">
              <span>Less: Supplier Costs</span>
              <span className="font-mono">
                ({formatCurrency(kpis.totalSupplierCost)})
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100 text-slate-600">
              <span>Less: Direct Expenses / Commissions</span>
              <span className="font-mono">
                ({formatCurrency(kpis.totalDirectExpense)})
              </span>
            </div>
            <div className="flex justify-between py-2 bg-emerald-50 px-3 rounded-lg font-semibold text-emerald-800">
              <span>Gross Profit</span>
              <span className="font-mono">
                {formatCurrency(kpis.grossProfit)}
              </span>
            </div>

            <div className="pt-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Operating Expenses
            </div>
            {Array.from(expensesByCategory.entries()).map(([cat, amt]) => (
              <div
                key={cat}
                className="flex justify-between py-1 text-slate-600 pl-2"
              >
                <span>{cat}</span>
                <span className="font-mono">{formatCurrency(amt)}</span>
              </div>
            ))}
            <div className="flex justify-between py-1.5 border-t border-slate-200 font-medium text-slate-700">
              <span>Total Operating Expenses</span>
              <span className="font-mono text-rose-600">
                ({formatCurrency(kpis.operatingExpenses)})
              </span>
            </div>

            <div className="flex justify-between py-3 px-3 rounded-xl bg-slate-900 text-white font-bold text-base">
              <span>Net Profit</span>
              <span className="font-mono">{formatCurrency(kpis.netProfit)}</span>
            </div>
          </div>
        </div>

        {/* Cash & Balance Reconciliation */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 font-semibold text-slate-900">
              Cash, Receivables &amp; Payables Summary
            </div>
            <div className="p-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Total Invoiced Sales</span>
                <span className="font-mono font-semibold">
                  {formatCurrency(kpis.totalSales)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Collected from Customers</span>
                <span className="font-mono text-sky-700 font-semibold">
                  {formatCurrency(kpis.totalCollected)}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="font-medium text-amber-700">
                  Outstanding Receivables
                </span>
                <span className="font-mono font-bold text-amber-700">
                  {formatCurrency(kpis.customerReceivables)}
                </span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-slate-600">Total Supplier Cost</span>
                <span className="font-mono font-semibold">
                  {formatCurrency(kpis.totalSupplierCost)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Paid to Suppliers</span>
                <span className="font-mono text-emerald-700 font-semibold">
                  {formatCurrency(kpis.totalPaidToSuppliers)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-rose-700">
                  Outstanding Supplier Payables
                </span>
                <span className="font-mono font-bold text-rose-700">
                  {formatCurrency(kpis.supplierPayables)}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 font-semibold text-slate-900">
              Service Margin Comparison
            </div>
            <table className="grid-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th className="text-right">Sales</th>
                  <th className="text-right">Profit</th>
                  <th className="text-right">Margin</th>
                </tr>
              </thead>
              <tbody>
                {serviceBreakdown.map((s) => (
                  <tr key={s.serviceType}>
                    <td className="font-semibold text-xs">{s.serviceType}</td>
                    <td className="text-right font-mono text-xs">
                      {formatCurrency(s.sales)}
                    </td>
                    <td className="text-right font-mono text-xs text-emerald-700 font-semibold">
                      {formatCurrency(s.profit)}
                    </td>
                    <td className="text-right font-mono text-xs">
                      {s.margin.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
