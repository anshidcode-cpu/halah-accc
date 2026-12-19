import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calculateBookingFinancials } from '@/lib/finance'

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json()
    const existing = await prisma.booking.findUnique({
      where: { id: params.id },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    const sellingPrice =
      body.sellingPrice !== undefined
        ? Number(body.sellingPrice)
        : existing.sellingPrice
    const discount =
      body.discount !== undefined ? Number(body.discount) : existing.discount
    const serviceFee =
      body.serviceFee !== undefined
        ? Number(body.serviceFee)
        : existing.serviceFee
    const otherCharge =
      body.otherCharge !== undefined
        ? Number(body.otherCharge)
        : existing.otherCharge
    const supplierCostTotal =
      body.supplierCostTotal !== undefined
        ? Number(body.supplierCostTotal)
        : existing.supplierCostTotal
    const directExpense =
      body.directExpense !== undefined
        ? Number(body.directExpense)
        : existing.directExpense

    const fin = calculateBookingFinancials({
      sellingPrice,
      discount,
      serviceFee,
      otherCharge,
      supplierCostTotal,
      directExpense,
    })

    const updated = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.update({
        where: { id: params.id },
        data: {
          status: body.status ?? existing.status,
          sellingPrice,
          discount,
          serviceFee,
          otherCharge,
          totalInvoice: fin.totalInvoice,
          supplierCostTotal: fin.supplierCostTotal,
          directExpense: fin.directExpense,
          grossProfit: fin.grossProfit,
        },
      })

      await tx.auditLog.create({
        data: {
          action: 'UPDATE',
          entity: 'Booking',
          entityId: booking.id,
          details: `Updated ${booking.bookingRef}: status=${booking.status}, invoice=${fin.totalInvoice}, profit=${fin.grossProfit}`,
        },
      })

      return booking
    })

    return NextResponse.json(updated)
  } catch (err) {
    console.error('PATCH /api/bookings/[id] error:', err)
    return NextResponse.json(
      { error: 'Failed to update booking' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const existing = await prisma.booking.findUnique({
      where: { id: params.id },
    })
    if (!existing) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    const cancelled = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.update({
        where: { id: params.id },
        data: { status: 'Cancelled' },
      })
      await tx.auditLog.create({
        data: {
          action: 'VOID',
          entity: 'Booking',
          entityId: booking.id,
          details: `Cancelled booking ${booking.bookingRef} (preserved audit history)`,
        },
      })
      return booking
    })

    return NextResponse.json(cancelled)
  } catch (err) {
    console.error('DELETE /api/bookings/[id] error:', err)
    return NextResponse.json(
      { error: 'Failed to cancel booking' },
      { status: 500 }
    )
  }
}
