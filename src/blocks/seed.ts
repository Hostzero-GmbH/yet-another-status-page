import type { Payload } from 'payload'
import { defaultPages, systemPageTypes } from './defaults'
import type { LayoutBlock } from './types'

/** Creates the built-in pages that do not exist yet. Existing pages are never touched. */
export async function ensureDefaultPages(payload: Payload): Promise<void> {
  for (const type of systemPageTypes) {
    try {
      const existing = await payload.find({
        collection: 'pages',
        where: { slug: { equals: type } },
        draft: true,
        depth: 0,
        limit: 1,
      })
      if (existing.totalDocs > 0) continue

      await payload.create({
        collection: 'pages',
        data: {
          title: defaultPages[type].title,
          type,
          slug: type,
          layout: defaultPages[type].layout as LayoutBlock[],
          _status: 'published',
        },
      })
      payload.logger.info(`Created default "${type}" page`)
    } catch (error) {
      // Another instance may have created it in the meantime; rendering falls back anyway.
      payload.logger.warn({ err: error }, `Could not create default "${type}" page`)
    }
  }
}
