import { prisma } from '@/lib/prisma'
import { FinanceWorkspace } from '@/components/FinanceWorkspace'

export const dynamic = 'force-dynamic'

export default async function FinancePage({
  searchParams,
}: {
  searchParams: { tab?: string }
}) {
  const [
    bookings,
    receipts,
    suppliers,
    supplierBills,
    supplierPayments,
    expenses,
    refunds,
  ] = await Promise.all([
    prisma.booking.findMany({
      include: { customer: true, receipts: true },
      orderBy: { bookingDate: 'desc' },
    }),
    prisma.receipt.findMany({
      include: { customer: true, booking: true },
      orderBy: { receiptDate: 'desc' },
    }),
    prisma.supplier.findMany({ where: { active: true }, orderBy: { name: 'asc' } }),
    prisma.supplierBill.findMany({
      include: { supplier: true, booking: true, payments: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.supplierPayment.findMany({
      include: { supplier: true },
      orderBy: { paymentDate: 'desc' },
    }),
    prisma.expense.findMany({ orderBy: { expenseDate: 'desc' } }),
    prisma.refund.findMany({
      include: { booking: { include: { customer: true } } },
      orderBy: { createdAt: 'desc' },
    }),
  ])

  return (
    <FinanceWorkspace
      initialTab={searchParams.tab || 'receipts'}
      bookings={bookings}
      receipts={receipts.map((r) => ({
        ...r,
        receiptDate: r.receiptDate.toISOString(),
      }))}
      suppliers={suppliers}
      supplierBills={supplierBills}
      supplierPayments={supplierPayments.map((p) => ({
        ...p,
        paymentDate: p.paymentDate.toISOString(),
      }))}
      expenses={expenses.map((e) => ({
        ...e,
        expenseDate: e.expenseDate.toISOString(),
      }))}
      refunds={refunds.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
      }))}
    />
  )
}
