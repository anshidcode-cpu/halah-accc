import { prisma } from '@/lib/prisma'
import { MasterDataWorkspace } from '@/components/MasterDataWorkspace'

export const dynamic = 'force-dynamic'

export default async function MasterDataPage() {
  const [customers, agencies, suppliers, masterItems] = await Promise.all([
    prisma.customer.findMany({ orderBy: { name: 'asc' } }),
    prisma.agency.findMany({ orderBy: { name: 'asc' } }),
    prisma.supplier.findMany({ orderBy: { name: 'asc' } }),
    prisma.masterData.findMany({ orderBy: [{ category: 'asc' }, { name: 'asc' }] }),
  ])

  return (
    <MasterDataWorkspace
      customers={customers}
      agencies={agencies}
      suppliers={suppliers}
      masterItems={masterItems}
    />
  )
}
