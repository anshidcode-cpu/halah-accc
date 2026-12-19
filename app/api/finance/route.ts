import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateRef, roundCurrency } from '@/lib/finance'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { kind } = body

    if (kind === 'RECEIPT') {
      const { bookingId, amount, paymentMethod, account, referenceNo, notes } =
        body
      const amt = roundCurrency(Number(amount))
      if (!bookingId || amt <= 0) {
        return NextResponse.json(
          { error: 'Valid bookingId and positive amount are required' },
          { status: 400 }
        )
      }

      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: { invoices: true, receipts: true },
      })
      if (!booking) {
        return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
      }

      const receipt = await prisma.$transaction(async (tx) => {
        const count = await tx.receipt.count()
        const invoice = booking.invoices[0]
        const created = await tx.receipt.create({
          data: {
            receiptNo: generateRef('REC', count + 1),
            bookingId: booking.id,
            customerId: booking.customerId,
            invoiceId: invoice?.id ?? null,
            amount: amt,
            paymentMethod: paymentMethod || 'Cash',
            account: account || 'Main Cash',
            referenceNo: referenceNo || null,
            notes: notes || null,
          },
        })

        if (invoice) {
          const totalCollected = roundCurrency(
            booking.receipts.reduce((s, r) => s + r.amount, 0) + amt
          )
          const nextStatus =
            totalCollected >= invoice.totalAmount ? 'Paid' : 'Partial'
          await tx.invoice.update({
            where: { id: invoice.id },
            data: { status: nextStatus },
          })
        }

        await tx.auditLog.create({
          data: {
            action: 'CREATE',
            entity: 'Receipt',
            entityId: created.id,
            details: `Recorded customer receipt ${created.receiptNo} of ${amt} for ${booking.bookingRef}`,
          },
        })

        return created
      })

      return NextResponse.json(receipt, { status: 201 })
    }

    if (kind === 'SUPPLIER_PAYMENT') {
      const {
        supplierId,
        bookingId,
        supplierBillId,
        amount,
        paymentMethod,
        account,
        referenceNo,
        notes,
      } = body
      const amt = roundCurrency(Number(amount))
      if (!supplierId || amt <= 0) {
        return NextResponse.json(
          { error: 'Valid supplierId and positive amount are required' },
          { status: 400 }
        )
      }

      const payment = await prisma.$transaction(async (tx) => {
        const count = await tx.supplierPayment.count()
        const created = await tx.supplierPayment.create({
          data: {
            paymentNo: generateRef('PAY', count + 1),
            supplierId,
            bookingId: bookingId || null,
            supplierBillId: supplierBillId || null,
            amount: amt,
            paymentMethod: paymentMethod || 'Bank Transfer',
            account: account || 'HDFC Bank',
            referenceNo: referenceNo || null,
            notes: notes || null,
          },
        })

        if (supplierBillId) {
          const bill = await tx.supplierBill.findUnique({
            where: { id: supplierBillId },
            include: { payments: true },
          })
          if (bill) {
            const paidTotal = roundCurrency(
              bill.payments.reduce((s, p) => s + p.amount, 0)
            )
            await tx.supplierBill.update({
              where: { id: bill.id },
              data: { status: paidTotal >= bill.amount ? 'Paid' : 'Partial' },
            })
          }
        }

        await tx.auditLog.create({
          data: {
            action: 'CREATE',
            entity: 'SupplierPayment',
            entityId: created.id,
            details: `Paid ${amt} to supplier (${created.paymentNo})`,
          },
        })

        return created
      })

      return NextResponse.json(payment, { status: 201 })
    }

    if (kind === 'EXPENSE') {
      const { category, amount, paymentAccount, paymentMethod, paidTo, notes } =
        body
      const amt = roundCurrency(Number(amount))
      if (!category || amt <= 0) {
        return NextResponse.json(
          { error: 'Category and positive amount are required' },
          { status: 400 }
        )
      }

      const expense = await prisma.$transaction(async (tx) => {
        const count = await tx.expense.count()
        const created = await tx.expense.create({
          data: {
            expenseNo: generateRef('EXP', count + 1),
            category,
            amount: amt,
            paymentAccount: paymentAccount || 'HDFC Bank',
            paymentMethod: paymentMethod || 'Bank Transfer',
            paidTo: paidTo || null,
            notes: notes || null,
          },
        })

        await tx.auditLog.create({
          data: {
            action: 'CREATE',
            entity: 'Expense',
            entityId: created.id,
            details: `Recorded expense ${created.expenseNo} (${category}): ${amt}`,
          },
        })

        return created
      })

      return NextResponse.json(expense, { status: 201 })
    }

    if (kind === 'REFUND') {
      const { bookingId, amount, reason } = body
      const amt = roundCurrency(Number(amount))
      if (!bookingId || amt <= 0 || !reason) {
        return NextResponse.json(
          { error: 'bookingId, positive amount, and reason are required' },
          { status: 400 }
        )
      }

      const refund = await prisma.$transaction(async (tx) => {
        const count = await tx.refund.count()
        const created = await tx.refund.create({
          data: {
            refundNo: generateRef('RFD', count + 1),
            bookingId,
            amount: amt,
            reason,
            status: 'Processed',
          },
        })
        await tx.booking.update({
          where: { id: bookingId },
          data: { status: 'Refunded' },
        })
        await tx.auditLog.create({
          data: {
            action: 'CREATE',
            entity: 'Refund',
            entityId: created.id,
            details: `Processed refund ${created.refundNo} of ${amt}: ${reason}`,
          },
        })
        return created
      })

      return NextResponse.json(refund, { status: 201 })
    }

    return NextResponse.json({ error: 'Unknown finance kind' }, { status: 400 })
  } catch (err) {
    console.error('POST /api/finance error:', err)
    return NextResponse.json(
      { error: 'Failed to record financial transaction' },
      { status: 500 }
    )
  }
}
