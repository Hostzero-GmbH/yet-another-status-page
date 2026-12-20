import type { Metadata } from 'next'
import { PageShell } from '@/blocks/PageShell'
import { getPage, isPreview, type SearchParams } from '@/blocks/page'
import { resolveDateTimeConfig } from '@/lib/datetime'
import { getSettings } from '@/lib/payload'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings()

  const title = settings.metaTitle || `${settings.siteName} Status`
  const description =
    settings.metaDescription || `Real-time status and incident updates for ${settings.siteName} services`

  return {
    title,
    description,
    openGraph: { title, description, type: 'website' },
    twitter: { card: 'summary', title, description },
  }
}

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const preview = await isPreview(searchParams)
  const [settings, page] = await Promise.all([getSettings(), getPage('home', preview)])

  return <PageShell page={page!} preview={preview} ctx={{ settings, dt: resolveDateTimeConfig(settings) }} />
}
