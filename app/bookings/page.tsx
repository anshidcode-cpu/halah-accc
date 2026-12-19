import { prisma } from '@/lib/prisma'
import { BookingsWorkspace } from '@/components/BookingsWorkspace'

export const dynamic = 'force-dynamic'

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: { service?: string; new?: string }
}) {
  const [bookings, customers, agencies, suppliers, masterData] =
    await Promise.all([
      prisma.booking.findMany({
        include: {
          customer: true,
          agency: true,
          ticketDetail: true,
          visaDetail: true,
          holidayDetail: true,
          umrahDetail: true,
          receipts: true,
          supplierPayments: true,
        },
        orderBy: { bookingDate: 'desc' },
      }),
      prisma.customer.findMany({ orderBy: { name: 'asc' } }),
      prisma.agency.findMany({ where: { active: true }, orderBy: { name: 'asc' } }),
      prisma.supplier.findMany({
        where: { active: true },
        orderBy: { name: 'asc' },
      }),
      prisma.masterData.findMany({
        where: { active: true },
        orderBy: { name: 'asc' },
      }),
    ])

  const serialized = bookings.map((b) => ({
    ...b,
    bookingDate: b.bookingDate.toISOString(),
  }))

  return (
    <BookingsWorkspace
      initialBookings={serialized}
      customers={customers}
      agencies={agencies}
      suppliers={suppliers}
      masterData={masterData}
      initialService={searchParams.service || 'ALL'}
      openNewModal={searchParams.new === '1'}
    />
  )
}
