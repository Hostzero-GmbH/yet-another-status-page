import { headers } from 'next/headers'
import type { Page } from '@/payload-types'
import { getCachedPayload } from '@/lib/payload'
import { blockLimits } from './configs'
import { defaultPages, systemPageTypes, type SystemPageType } from './defaults'
import type { LayoutBlock } from './types'

export type ResolvedPage = Pick<Page, 'title' | 'type' | 'description'> & { layout: LayoutBlock[] }

export type SearchParams = Promise<Record<string, string | string[] | undefined>>

/** Drafts are shown for `?preview=true`, and only to a logged-in editor. */
export async function isPreview(searchParams: SearchParams): Promise<boolean> {
  if ((await searchParams).preview !== 'true') return false
  const payload = await getCachedPayload()
  const { user } = await payload.auth({ headers: await headers() })
  return Boolean(user)
}

function fallback(type: SystemPageType): ResolvedPage {
  const page = defaultPages[type]
  return { title: page.title, type, layout: page.layout as LayoutBlock[] }
}

/**
 * The page stored under a slug. Built-in pages fall back to their default layout when the
 * document is missing or unpublished, so the status page never disappears.
 */
export async function getPage(slug: string, preview = false): Promise<ResolvedPage | null> {
  const payload = await getCachedPayload()
  const result = await payload.find({
    collection: 'pages',
    where: preview ? { slug: { equals: slug } } : { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
    draft: preview,
    depth: 0,
    limit: 1,
  })

  const doc = result.docs[0]
  if (doc) {
    // A draft is not validated, so the cap on blocks is applied here too
    const layout = (doc.layout || []).slice(0, blockLimits.blocksPerPage)
    return { title: doc.title, type: doc.type, description: doc.description, layout }
  }
  return systemPageTypes.includes(slug as SystemPageType) ? fallback(slug as SystemPageType) : null
}
