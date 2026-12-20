import type { CollectionConfig } from 'payload'
import { allowedBlocks, blockConfigs, blockLimits, pageTypes, type PageType } from '@/blocks/configs'
import { reservedSlugs, systemPageTypes } from '@/blocks/defaults'
import { authenticatedOrTestWrite, publishedOrAuthenticated } from '@/lib/access'
import { getServerUrl } from '@/lib/utils'

const isSystemType = (type: unknown): boolean => systemPageTypes.includes(type as never)

const typeLabels: Record<PageType, string> = {
  home: 'Home page ( / )',
  incident: 'Incident page ( /i/… )',
  maintenance: 'Maintenance page ( /m/… )',
  history: 'History page ( /history/… )',
  page: 'Custom page',
}

/** Where a page can be looked at. Incident and maintenance pages need an existing document. */
async function previewPath(
  data: Record<string, unknown>,
  find: (collection: 'incidents' | 'maintenances') => Promise<string | null | undefined>,
): Promise<string | null> {
  switch (data.type as PageType) {
    case 'home':
      return '/'
    case 'history':
      return '/history'
    case 'incident': {
      const shortId = await find('incidents')
      return shortId ? `/i/${shortId}` : null
    }
    case 'maintenance': {
      const shortId = await find('maintenances')
      return shortId ? `/m/${shortId}` : null
    }
    default:
      return data.slug ? `/${data.slug}` : null
  }
}

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Page', plural: 'Pages' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'type', 'slug', '_status', 'updatedAt'],
    group: 'Pages',
    description:
      'What visitors see. Each page is a list of blocks you can add, remove and reorder. Incidents, maintenances and notifications work the same whatever the pages look like.',
    livePreview: {
      url: async ({ data, req }) => {
        const path = await previewPath(data, async (collection) => {
          const result = await req.payload.find({ collection, limit: 1, sort: '-createdAt', depth: 0 })
          return result.docs[0]?.shortId
        })
        return path ? `${getServerUrl()}${path}?preview=true` : null
      },
    },
  },
  versions: {
    drafts: { autosave: { interval: 800 } },
    maxPerDoc: 25,
  },
  access: {
    // Visitors only ever get published pages; drafts need a login.
    read: publishedOrAuthenticated,
    create: authenticatedOrTestWrite,
    update: authenticatedOrTestWrite,
    delete: authenticatedOrTestWrite,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: { description: 'Shown next to the logo and, on custom pages, in the browser tab.' },
    },
    {
      name: 'type',
      type: 'select',
      required: true,
      defaultValue: 'page',
      index: true,
      label: 'Page Type',
      options: pageTypes.map((value) => ({ label: typeLabels[value], value })),
      admin: {
        position: 'sidebar',
        description: 'There is one page of each built-in type. Any number of custom pages can be added.',
      },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Address of a custom page, e.g. "sla" for /sla. Set automatically for built-in pages.',
        condition: (data) => !isSystemType(data?.type),
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => {
            if (isSystemType(data?.type)) return data!.type
            return typeof value === 'string' ? value.trim().toLowerCase() : value
          },
        ],
      },
      validate: (value: unknown, { data }: { data: Record<string, unknown> }) => {
        if (isSystemType(data?.type)) return true
        if (typeof value !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)) {
          return 'Use lowercase letters, numbers and hyphens.'
        }
        if (reservedSlugs.includes(value)) return `"${value}" is reserved, choose another address.`
        return true
      },
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Meta Description',
      admin: {
        position: 'sidebar',
        description: 'For search engines. Used on custom pages.',
        condition: (data) => !isSystemType(data?.type),
      },
    },
    {
      name: 'layout',
      type: 'blocks',
      label: 'Blocks',
      labels: { singular: 'Block', plural: 'Blocks' },
      blocks: blockConfigs,
      maxRows: blockLimits.blocksPerPage,
      filterOptions: ({ data }) => allowedBlocks(data?.type as PageType),
      admin: {
        initCollapsed: true,
        description: 'Rendered top to bottom between the header and the footer.',
      },
    },
  ],
}
