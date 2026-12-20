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

const findIncident = cache(async (shortId: string) => {
  const payload = await getCachedPayload()
  const result = await payload.find({
    collection: 'incidents',
    where: { shortId: { equals: shortId } },
    depth: 1,
    limit: 1,
  })
  return result.docs[0] ?? null
})

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { shortId } = await params
  const [incident, settings] = await Promise.all([findIncident(shortId), getSettings()])

  if (!incident) {
    return { title: 'Incident Not Found' }
  }

  const title = `${incident.title} - ${settings.siteName}`
  const description = `Incident details and updates for ${incident.title}`

  return {
    title,
    description,
    openGraph: { title, description, type: 'website' },
    twitter: { card: 'summary', title, description },
  }
}

export default async function IncidentPage({ params, searchParams }: PageProps) {
  const { shortId } = await params
  const incident = await findIncident(shortId)
  if (!incident) notFound()

  const preview = await isPreview(searchParams)
  const [settings, page] = await Promise.all([getSettings(), getPage('incident', preview)])

  return (
    <PageShell page={page!} preview={preview} ctx={{ settings, dt: resolveDateTimeConfig(settings), incident }} />
  )
}
