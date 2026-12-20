import { cache } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageShell } from '@/blocks/PageShell'
import { getPage, isPreview, type SearchParams } from '@/blocks/page'
import { resolveDateTimeConfig } from '@/lib/datetime'
import { getCachedPayload, getSettings } from '@/lib/payload'

export const dynamic = 'force-dynamic'
export const revalidate = 0

interface PageProps {
  params: Promise<{ shortId: string }>
  searchParams: SearchParams
}

const findMaintenance = cache(async (shortId: string) => {
  const payload = await getCachedPayload()
  const result = await payload.find({
    collection: 'maintenances',
    where: { shortId: { equals: shortId } },
    depth: 1,
    limit: 1,
  })
  return result.docs[0] ?? null
})

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { shortId } = await params
  const [maintenance, settings] = await Promise.all([findMaintenance(shortId), getSettings()])

  if (!maintenance) {
    return { title: 'Maintenance Not Found' }
  }

  const title = `${maintenance.title} - ${settings.siteName}`
  const description = `Scheduled maintenance: ${maintenance.title}`

  return {
    title,
    description,
    openGraph: { title, description, type: 'website' },
    twitter: { card: 'summary', title, description },
  }
}

export default async function MaintenancePage({ params, searchParams }: PageProps) {
  const { shortId } = await params
  const maintenance = await findMaintenance(shortId)
  if (!maintenance) notFound()

  const preview = await isPreview(searchParams)
  const [settings, page] = await Promise.all([getSettings(), getPage('maintenance', preview)])

  return (
    <PageShell page={page!} preview={preview} ctx={{ settings, dt: resolveDateTimeConfig(settings), maintenance }} />
  )
}
