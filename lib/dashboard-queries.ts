import { prisma } from './prisma'
import { roundCurrency } from './finance'

export async function getDashboardData(dateRange?: { from?: Date; to?: Date }) {
  const hasFrom = Boolean(dateRange?.from)
  const hasTo = Boolean(dateRange?.to)

  const dateFilter = (field: string) =>
    hasFrom || hasTo
      ? {
          [field]: {
            ...(dateRange?.from ? { gte: dateRange.from } : {}),
            ...(dateRange?.to ? { lte: dateRange.to } : {}),
          },
        }
      : {}

  const [bookings, receipts, supplierPayments, expenses, leadsCount, campaigns] =
    await Promise.all([
      prisma.booking.findMany({
        where: dateFilter('bookingDate'),
        include: {
          customer: true,
          agency: true,
          receipts: true,
          supplierPayments: true,
        },
        orderBy: { bookingDate: 'desc' },
      }),
      prisma.receipt.findMany({
        where: dateFilter('receiptDate'),
        include: { customer: true, booking: true },
        orderBy: { receiptDate: 'desc' },
      }),
      prisma.supplierPayment.findMany({
        where: dateFilter('paymentDate'),
        include: { supplier: true, booking: true },
        orderBy: { paymentDate: 'desc' },
      }),
      prisma.expense.findMany({
        where: dateFilter('expenseDate'),
        orderBy: { expenseDate: 'desc' },
      }),
      prisma.lead.count({ where: { status: { notIn: ['Won', 'Lost'] } } }),
      prisma.campaign.findMany({ include: { leads: true } }),
    ])

  const activeBookings = bookings.filter(
    (b) => b.status !== 'Cancelled' && b.status !== 'Refunded'
  )

  const totalSales = roundCurrency(
    activeBookings.reduce((sum, b) => sum + b.totalInvoice, 0)
  )
  const totalSupplierCost = roundCurrency(
    activeBookings.reduce((sum, b) => sum + b.supplierCostTotal, 0)
  )
  const totalDirectExpense = roundCurrency(
    activeBookings.reduce((sum, b) => sum + b.directExpense, 0)
  )
  const grossProfit = roundCurrency(
    activeBookings.reduce((sum, b) => sum + b.grossProfit, 0)
  )
  const operatingExpenses = roundCurrency(
    expenses.reduce((sum, e) => sum + e.amount, 0)
  )
  const netProfit = roundCurrency(grossProfit - operatingExpenses)

  const totalCollected = roundCurrency(
    receipts.reduce((sum, r) => sum + r.amount, 0)
  )
  const totalPaidToSuppliers = roundCurrency(
    supplierPayments.reduce((sum, p) => sum + p.amount, 0)
  )

  const customerReceivables = roundCurrency(Math.max(0, totalSales - totalCollected))
  const supplierPayables = roundCurrency(
    Math.max(0, totalSupplierCost - totalPaidToSuppliers)
  )

  // Cash & Bank account balances
  const accountMap = new Map<string, number>()
  for (const r of receipts) {
    accountMap.set(r.account, roundCurrency((accountMap.get(r.account) ?? 0) + r.amount))
  }
  for (const p of supplierPayments) {
    accountMap.set(p.account, roundCurrency((accountMap.get(p.account) ?? 0) - p.amount))
  }
  for (const e of expenses) {
    accountMap.set(
      e.paymentAccount,
      roundCurrency((accountMap.get(e.paymentAccount) ?? 0) - e.amount)
    )
  }

  const accountBalances = Array.from(accountMap.entries()).map(([account, balance]) => ({
    account,
    balance,
  }))
  const totalCashAndBank = roundCurrency(
    accountBalances.reduce((sum, a) => sum + a.balance, 0)
  )

  // Service-wise breakdown
  const serviceTypes = ['TICKET', 'TRAIN', 'BUS', 'VISA', 'HOLIDAY', 'UMRAH'] as const
  const serviceBreakdown = serviceTypes.map((type) => {
    const items = activeBookings.filter((b) => b.serviceType === type)
    const sales = roundCurrency(items.reduce((s, b) => s + b.totalInvoice, 0))
    const cost = roundCurrency(
      items.reduce((s, b) => s + b.supplierCostTotal + b.directExpense, 0)
    )
    const profit = roundCurrency(items.reduce((s, b) => s + b.grossProfit, 0))
    const margin = sales > 0 ? roundCurrency((profit / sales) * 100) : 0
    return {
      serviceType: type,
      count: items.length,
      sales,
      cost,
      profit,
      margin,
    }
  })

  return {
    kpis: {
      totalSales,
      totalSupplierCost,
      totalDirectExpense,
      grossProfit,
      operatingExpenses,
      netProfit,
      totalCollected,
      customerReceivables,
      totalPaidToSuppliers,
      supplierPayables,
      totalCashAndBank,
      bookingCount: activeBookings.length,
      openLeadsCount: leadsCount,
      activeCampaignsCount: campaigns.length,
    },
    accountBalances,
    serviceBreakdown,
    recentBookings: bookings.slice(0, 8),
    recentReceipts: receipts.slice(0, 5),
  }
}
