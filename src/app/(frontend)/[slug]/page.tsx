import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { reservedSlugs } from '@/blocks/defaults'
import { PageShell } from '@/blocks/PageShell'
import { getPage, isPreview, type SearchParams } from '@/blocks/page'
import { resolveDateTimeConfig } from '@/lib/datetime'
import { getSettings } from '@/lib/payload'

export const dynamic = 'force-dynamic'
export const revalidate = 0

interface PageProps {
  params: Promise<{ slug: string }>
  searchParams: SearchParams
}

// Built-in pages live under their own routes, not under their slug.
async function findCustomPage(slug: string, preview: boolean) {
  if (reservedSlugs.includes(slug)) return null
  const page = await getPage(slug, preview)
  return page?.type === 'page' ? page : null
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const page = await findCustomPage(slug, await isPreview(searchParams))
  if (!page) return { title: 'Page Not Found' }

  const description = page.description || undefined
  return {
    title: page.title,
    description,
    openGraph: { title: page.title, description, type: 'website' },
    twitter: { card: 'summary', title: page.title, description },
  }
}

export default async function CustomPage({ params, searchParams }: PageProps) {
  const { slug } = await params
  const preview = await isPreview(searchParams)
  const page = await findCustomPage(slug, preview)
  if (!page) notFound()

  const settings = await getSettings()
  return <PageShell page={page} preview={preview} ctx={{ settings, dt: resolveDateTimeConfig(settings) }} />
}
