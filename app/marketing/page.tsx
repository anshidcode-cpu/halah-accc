import { prisma } from '@/lib/prisma'
import { MarketingWorkspace } from '@/components/MarketingWorkspace'

export const dynamic = 'force-dynamic'

export default async function MarketingPage() {
  const [leads, campaigns] = await Promise.all([
    prisma.lead.findMany({
      include: { campaign: true },
      orderBy: { enquiryDate: 'desc' },
    }),
    prisma.campaign.findMany({
      include: { leads: true },
      orderBy: { startDate: 'desc' },
    }),
  ])

  return (
    <MarketingWorkspace
      leads={leads.map((l) => ({
        ...l,
        enquiryDate: l.enquiryDate.toISOString(),
      }))}
      campaigns={campaigns.map((c) => ({
        ...c,
        startDate: c.startDate.toISOString(),
        endDate: c.endDate.toISOString(),
      }))}
    />
  )
}
