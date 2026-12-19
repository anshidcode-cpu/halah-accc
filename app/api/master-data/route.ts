import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { type } = body

    if (type === 'CUSTOMER') {
      const created = await prisma.customer.create({
        data: {
          name: body.name,
          phone: body.phone,
          email: body.email || null,
          address: body.address || null,
          language: body.language || 'English',
          tags: body.tags || null,
        },
      })
      return NextResponse.json(created, { status: 201 })
    }

    if (type === 'AGENCY') {
      const created = await prisma.agency.create({
        data: {
          name: body.name,
          code: body.code || null,
          contactPerson: body.contactPerson || null,
          phone: body.phone || null,
          commissionTerms: body.commissionTerms || null,
        },
      })
      return NextResponse.json(created, { status: 201 })
    }

    if (type === 'SUPPLIER') {
      const created = await prisma.supplier.create({
        data: {
          type: body.supplierType || 'AIRLINE',
          name: body.name,
          contact: body.contact || null,
          email: body.email || null,
          currency: body.currency || 'INR',
        },
      })
      return NextResponse.json(created, { status: 201 })
    }

    if (type === 'MASTER') {
      const created = await prisma.masterData.create({
        data: {
          category: body.category,
          name: body.name,
          code: body.code || null,
          aliases: body.aliases || null,
        },
      })
      return NextResponse.json(created, { status: 201 })
    }

    if (type === 'LEAD') {
      const created = await prisma.lead.create({
        data: {
          name: body.name,
          phone: body.phone,
          service: body.service || 'TICKET',
          destination: body.destination || null,
          source: body.source || 'Walk-in',
          campaignId: body.campaignId || null,
          status: body.status || 'New',
        },
      })
      return NextResponse.json(created, { status: 201 })
    }

    if (type === 'LEAD_STATUS') {
      const updated = await prisma.lead.update({
        where: { id: body.id },
        data: { status: body.status },
      })
      return NextResponse.json(updated)
    }

    if (type === 'CAMPAIGN') {
      const created = await prisma.campaign.create({
        data: {
          name: body.name,
          channel: body.channel,
          startDate: new Date(body.startDate || new Date()),
          endDate: new Date(body.endDate || new Date()),
          budget: Number(body.budget) || 0,
          actualSpend: Number(body.actualSpend) || 0,
          target: body.target || null,
        },
      })
      return NextResponse.json(created, { status: 201 })
    }

    return NextResponse.json({ error: 'Unknown type' }, { status: 400 })
  } catch (err) {
    console.error('POST /api/master-data error:', err)
    return NextResponse.json(
      { error: 'Failed to save master data' },
      { status: 500 }
    )
  }
}
