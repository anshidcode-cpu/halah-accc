import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding INT Travels database...')

  // Clear existing data
  await prisma.auditLog.deleteMany()
  await prisma.receipt.deleteMany()
  await prisma.invoice.deleteMany()
  await prisma.supplierPayment.deleteMany()
  await prisma.supplierBill.deleteMany()
  await prisma.bookingCostLine.deleteMany()
  await prisma.ticketDetail.deleteMany()
  await prisma.visaDetail.deleteMany()
  await prisma.holidayDetail.deleteMany()
  await prisma.umrahDetail.deleteMany()
  await prisma.booking.deleteMany()
  await prisma.lead.deleteMany()
  await prisma.campaign.deleteMany()
  await prisma.customer.deleteMany()
  await prisma.agency.deleteMany()
  await prisma.supplier.deleteMany()
  await prisma.masterData.deleteMany()
  await prisma.user.deleteMany()
  await prisma.expense.deleteMany()

  // 1. Users
  const admin = await prisma.user.create({
    data: {
      name: 'Anshid (Owner)',
      email: 'anshid@inttravels.com',
      role: 'OWNER',
      active: true,
    },
  })

  // 2. Master Data
  const masterItems = [
    { category: 'AIRLINE', name: 'Emirates', code: 'EK' },
    { category: 'AIRLINE', name: 'Air India', code: 'AI' },
    { category: 'AIRLINE', name: 'Qatar Airways', code: 'QR' },
    { category: 'AIRLINE', name: 'Saudi Arabian Airlines', code: 'SV' },
    { category: 'AIRPORT', name: 'Calicut (CCJ)', code: 'CCJ' },
    { category: 'AIRPORT', name: 'Dubai (DXB)', code: 'DXB' },
    { category: 'AIRPORT', name: 'Jeddah (JED)', code: 'JED' },
    { category: 'DESTINATION', name: 'Dubai, UAE', code: 'DXB' },
    { category: 'DESTINATION', name: 'Saudi Arabia', code: 'KSA' },
    { category: 'DESTINATION', name: 'Malaysia', code: 'KUL' },
    { category: 'VISA_TYPE', name: 'Tourist 30 Days', code: 'T30' },
    { category: 'VISA_TYPE', name: 'Umrah Visa', code: 'UMR' },
    { category: 'PACKAGE_NAME', name: 'Dubai Wonder 5N/6D', code: 'DXB5' },
    { category: 'PACKAGE_NAME', name: 'Premium Umrah Group', code: 'UMRGRP' },
    { category: 'EXPENSE_CATEGORY', name: 'Rent', code: 'RENT' },
    { category: 'EXPENSE_CATEGORY', name: 'Salary', code: 'SAL' },
    { category: 'EXPENSE_CATEGORY', name: 'Marketing', code: 'MKT' },
    { category: 'EXPENSE_CATEGORY', name: 'Utilities', code: 'UTIL' },
    { category: 'PAYMENT_METHOD', name: 'Cash', code: 'CSH' },
    { category: 'PAYMENT_METHOD', name: 'Bank Transfer', code: 'BNK' },
    { category: 'PAYMENT_METHOD', name: 'UPI', code: 'UPI' },
  ]

  for (const m of masterItems) {
    await prisma.masterData.create({ data: m })
  }

  // 3. Customers
  const customer1 = await prisma.customer.create({
    data: {
      name: 'Mohammed Ali',
      phone: '+91 9847123456',
      email: 'mohammed.ali@example.com',
      address: 'Kozhikode, Kerala',
      language: 'Malayalam',
      tags: 'VIP, Frequent Flyer',
      notes: 'Prefers window seat',
    },
  })

  const customer2 = await prisma.customer.create({
    data: {
      name: 'Fathima Beevi',
      phone: '+91 9946789012',
      email: 'fathima@example.com',
      address: 'Malappuram, Kerala',
      language: 'Malayalam',
      tags: 'Family',
    },
  })

  // 4. Agencies
  const agency1 = await prisma.agency.create({
    data: {
      name: 'Flight Creative Travels',
      code: 'FCT',
      contactPerson: 'Rasheed',
      phone: '+91 9895012345',
      email: 'partner@flightcreative.com',
      commissionTerms: 'Flat 5% on Ticketing',
    },
  })

  // 5. Suppliers
  const supplier1 = await prisma.supplier.create({
    data: {
      type: 'AIRLINE',
      name: 'Emirates Consolidator - Akbar Travels',
      contact: 'Support Desk',
      email: 'ccj@akbaronline.com',
      currency: 'INR',
      paymentTerms: 'Immediate',
    },
  })

  const supplier2 = await prisma.supplier.create({
    data: {
      type: 'VISA_PROCESSOR',
      name: 'Al-Hijaz Visa Services',
      contact: 'Faizal',
      email: 'visa@alhijaz.com',
      currency: 'INR',
    },
  })

  // 6. Campaign & Lead
  const campaign = await prisma.campaign.create({
    data: {
      name: 'Umrah Ramadan Special 2026',
      channel: 'Instagram Ads',
      startDate: new Date('2026-02-01'),
      endDate: new Date('2026-03-30'),
      budget: 25000,
      actualSpend: 20000,
      target: 'Umrah Bookings',
    },
  })

  const lead = await prisma.lead.create({
    data: {
      name: 'Abdul Latheef',
      phone: '+91 9745112233',
      email: 'latheef@example.com',
      service: 'UMRAH',
      destination: 'Makkah & Madinah',
      source: 'Instagram',
      campaignId: campaign.id,
      status: 'Won',
      customerId: customer2.id,
    },
  })

  // 7. Sample Bookings & Financials
  // Booking 1: Flight Ticket
  const booking1 = await prisma.booking.create({
    data: {
      bookingRef: 'INT-TK-2026-0001',
      serviceType: 'TICKET',
      bookingDate: new Date(),
      status: 'Confirmed',
      customerId: customer1.id,
      assignedStaff: 'Anshid',
      sellingPrice: 21000,
      discount: 500,
      serviceFee: 500,
      totalInvoice: 21000,
      supplierCostTotal: 18500,
      directExpense: 100,
      grossProfit: 2400, // 21000 - 18500 - 100
      currency: 'INR',
      ticketDetail: {
        create: {
          airline: 'Emirates',
          pnr: 'EK789A',
          ticketNumber: '1762839401',
          origin: 'CCJ',
          destination: 'DXB',
          departureDate: new Date('2026-03-15'),
          travelClass: 'Economy',
          tripType: 'One-way',
          passengerName: 'Mohammed Ali',
          paxCount: 1,
          ticketingStatus: 'Issued',
        },
      },
      costLines: {
        create: [
          {
            supplierId: supplier1.id,
            description: 'CCJ-DXB Air Ticket Base + Tax',
            costAmount: 18500,
            currency: 'INR',
          },
        ],
      },
      invoices: {
        create: [
          {
            invoiceNo: 'INV-2026-0001',
            amount: 21000,
            totalAmount: 21000,
            status: 'Partial',
            dueDate: new Date('2026-03-10'),
          },
        ],
      },
      receipts: {
        create: [
          {
            receiptNo: 'REC-2026-0001',
            customerId: customer1.id,
            amount: 10000,
            paymentMethod: 'UPI',
            account: 'HDFC Bank',
            referenceNo: 'UPI/61239485',
            notes: 'Advance payment',
          },
        ],
      },
      supplierBills: {
        create: [
          {
            billNo: 'BILL-SUP-001',
            supplierId: supplier1.id,
            amount: 18500,
            status: 'Unpaid',
            dueDate: new Date('2026-03-20'),
          },
        ],
      },
    },
  })

  // Booking 2: Visa Service
  const booking2 = await prisma.booking.create({
    data: {
      bookingRef: 'INT-VS-2026-0002',
      serviceType: 'VISA',
      bookingDate: new Date(),
      status: 'Confirmed',
      customerId: customer2.id,
      agencyId: agency1.id,
      assignedStaff: 'Anshid',
      sellingPrice: 7500,
      discount: 0,
      serviceFee: 500,
      totalInvoice: 7500,
      supplierCostTotal: 6000,
      directExpense: 0,
      grossProfit: 1500,
      currency: 'INR',
      visaDetail: {
        create: {
          applicantName: 'Fathima Beevi',
          country: 'UAE',
          visaType: 'Tourist 30 Days',
          paxCount: 1,
          travelDate: new Date('2026-03-20'),
          processor: 'Al-Hijaz Visa Services',
          referenceNo: 'VISA-DXB-988',
          visaStatus: 'Approved',
        },
      },
      costLines: {
        create: [
          {
            supplierId: supplier2.id,
            description: 'UAE 30 Days Tourist Visa Fee',
            costAmount: 6000,
            currency: 'INR',
          },
        ],
      },
      invoices: {
        create: [
          {
            invoiceNo: 'INV-2026-0002',
            amount: 7500,
            totalAmount: 7500,
            status: 'Paid',
            dueDate: new Date('2026-03-05'),
          },
        ],
      },
      receipts: {
        create: [
          {
            receiptNo: 'REC-2026-0002',
            customerId: customer2.id,
            amount: 7500,
            paymentMethod: 'Cash',
            account: 'Main Cash',
            notes: 'Full payment cash',
          },
        ],
      },
    },
  })

  // 8. Operating Expenses
  await prisma.expense.create({
    data: {
      expenseNo: 'EXP-2026-001',
      category: 'Rent',
      amount: 25000,
      paymentAccount: 'HDFC Bank',
      paymentMethod: 'Bank Transfer',
      expenseDate: new Date(),
      paidTo: 'Building Owner',
      notes: 'Office rent for March 2026',
    },
  })

  console.log('Seeding completed successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
