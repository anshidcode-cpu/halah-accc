import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calculateBookingFinancials, generateRef } from '@/lib/finance'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const service = searchParams.get('service')
  const status = searchParams.get('status')
  const search = searchParams.get('search')?.trim()

  const where: Record<string, unknown> = {}
  if (service && service !== 'ALL') {
    where.serviceType = service
  }
  if (status && status !== 'ALL') {
    where.status = status
  }
  if (search) {
    where.OR = [
      { bookingRef: { contains: search } },
      { customer: { name: { contains: search } } },
      { customer: { phone: { contains: search } } },
    ]
  }

  const bookings = await prisma.booking.findMany({
    where,
    include: {
      customer: true,
      agency: true,
      ticketDetail: true,
      visaDetail: true,
      holidayDetail: true,
      umrahDetail: true,
      costLines: { include: { supplier: true } },
      invoices: true,
      receipts: true,
      supplierPayments: true,
    },
    orderBy: { bookingDate: 'desc' },
  })

  return NextResponse.json(bookings)
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      serviceType,
      customerId,
      agencyId,
      assignedStaff,
      bookingDate,
      status = 'Confirmed',
      sellingPrice = 0,
      discount = 0,
      serviceFee = 0,
      otherCharge = 0,
      supplierCostTotal = 0,
      directExpense = 0,
      supplierId,
      costDescription,
      currency = 'INR',
      detail = {},
    } = body

    if (!serviceType || !customerId) {
      return NextResponse.json(
        { error: 'serviceType and customerId are required' },
        { status: 400 }
      )
    }

    const prefixMap: Record<string, string> = {
      TICKET: 'TK',
      TRAIN: 'TR',
      BUS: 'BS',
      VISA: 'VS',
      HOLIDAY: 'HL',
      UMRAH: 'UM',
    }
    const prefix = prefixMap[serviceType] || 'BK'
    const count = await prisma.booking.count({ where: { serviceType } })
    const bookingRef = generateRef(prefix, count + 1 + Math.floor(Math.random() * 10))

    const fin = calculateBookingFinancials({
      sellingPrice: Number(sellingPrice),
      discount: Number(discount),
      serviceFee: Number(serviceFee),
      otherCharge: Number(otherCharge),
      supplierCostTotal: Number(supplierCostTotal),
      directExpense: Number(directExpense),
    })

    const created = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.create({
        data: {
          bookingRef,
          serviceType,
          bookingDate: bookingDate ? new Date(bookingDate) : new Date(),
          status,
          customerId,
          agencyId: agencyId || null,
          assignedStaff: assignedStaff || 'Anshid',
          sellingPrice: Number(sellingPrice) || 0,
          discount: Number(discount) || 0,
          serviceFee: Number(serviceFee) || 0,
          otherCharge: Number(otherCharge) || 0,
          totalInvoice: fin.totalInvoice,
          supplierCostTotal: fin.supplierCostTotal,
          directExpense: fin.directExpense,
          grossProfit: fin.grossProfit,
          currency,
        },
      })

      if (
        serviceType === 'TICKET' ||
        serviceType === 'TRAIN' ||
        serviceType === 'BUS'
      ) {
        await tx.ticketDetail.create({
          data: {
            bookingId: booking.id,
            airline:
              detail.airline ||
              (serviceType === 'TRAIN'
                ? 'Indian Railways'
                : serviceType === 'BUS'
                ? 'KSRTC / Private Bus'
                : 'Emirates'),
            pnr: detail.pnr || 'PENDING',
            ticketNumber: detail.ticketNumber || 'PENDING',
            origin: detail.origin || (serviceType === 'TICKET' ? 'CCJ' : 'CLT'),
            destination:
              detail.destination || (serviceType === 'TICKET' ? 'DXB' : 'COK'),
            departureDate: detail.departureDate
              ? new Date(detail.departureDate)
              : new Date(),
            returnDate: detail.returnDate ? new Date(detail.returnDate) : null,
            travelClass: detail.travelClass || 'Standard',
            tripType: detail.tripType || 'One-way',
            passengerName: detail.passengerName || 'Primary Passenger',
            paxCount: Number(detail.paxCount) || 1,
            ticketingStatus: detail.ticketingStatus || 'Issued',
          },
        })
      } else if (serviceType === 'VISA') {
        await tx.visaDetail.create({
          data: {
            bookingId: booking.id,
            applicantName: detail.applicantName || 'Primary Applicant',
            country: detail.country || 'UAE',
            visaType: detail.visaType || 'Tourist 30 Days',
            paxCount: Number(detail.paxCount) || 1,
            travelDate: detail.travelDate ? new Date(detail.travelDate) : null,
            processor: detail.processor || null,
            referenceNo: detail.referenceNo || null,
            visaStatus: detail.visaStatus || 'Processing',
          },
        })
      } else if (serviceType === 'HOLIDAY') {
        await tx.holidayDetail.create({
          data: {
            bookingId: booking.id,
            packageName: detail.packageName || 'Custom Holiday',
            destination: detail.destination || 'Dubai',
            startDate: detail.startDate ? new Date(detail.startDate) : new Date(),
            endDate: detail.endDate ? new Date(detail.endDate) : new Date(),
            travellerCount: Number(detail.travellerCount) || 1,
            itineraryNotes: detail.itineraryNotes || null,
          },
        })
      } else if (serviceType === 'UMRAH') {
        await tx.umrahDetail.create({
          data: {
            bookingId: booking.id,
            groupName: detail.groupName || 'Umrah Batch',
            packageName: detail.packageName || 'Standard Umrah',
            departureDate: detail.departureDate
              ? new Date(detail.departureDate)
              : new Date(),
            returnDate: detail.returnDate ? new Date(detail.returnDate) : new Date(),
            pilgrimCount: Number(detail.pilgrimCount) || 1,
            route: detail.route || 'CCJ-JED-CCJ',
            groupLeader: detail.groupLeader || null,
            hotelMakkah: detail.hotelMakkah || null,
            hotelMadinah: detail.hotelMadinah || null,
          },
        })
      }

      if (fin.supplierCostTotal > 0) {
        await tx.bookingCostLine.create({
          data: {
            bookingId: booking.id,
            supplierId: supplierId || null,
            description: costDescription || `${serviceType} Supplier Cost`,
            costAmount: fin.supplierCostTotal,
            currency,
          },
        })

        if (supplierId) {
          const billCount = await tx.supplierBill.count()
          await tx.supplierBill.create({
            data: {
              billNo: generateRef('BILL', billCount + 1),
              bookingId: booking.id,
              supplierId,
              amount: fin.supplierCostTotal,
              status: 'Unpaid',
            },
          })
        }
      }

      if (fin.totalInvoice > 0) {
        const invCount = await tx.invoice.count()
        await tx.invoice.create({
          data: {
            invoiceNo: generateRef('INV', invCount + 1),
            bookingId: booking.id,
            amount: fin.totalInvoice,
            taxAmount: 0,
            totalAmount: fin.totalInvoice,
            status: 'Unpaid',
          },
        })
      }

      await tx.auditLog.create({
        data: {
          action: 'CREATE',
          entity: 'Booking',
          entityId: booking.id,
          details: `Created ${serviceType} booking ${booking.bookingRef} for invoice ${fin.totalInvoice}`,
        },
      })

      return booking
    })

    return NextResponse.json(created, { status: 201 })
  } catch (err) {
    console.error('POST /api/bookings error:', err)
    return NextResponse.json(
      { error: 'Failed to create booking' },
      { status: 500 }
    )
  }
}
