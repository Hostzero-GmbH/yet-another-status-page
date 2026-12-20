import type { Block, Field } from 'payload'

/**
 * Block definitions
 *
 * A page is an ordered list of these blocks. This file holds only the Payload schema of each
 * block, so it can be loaded by the config without pulling in React. The component and the
 * data loader of a block live in `src/blocks/<Name>/`.
 */

/** The banner sentence for each overall status. Editors can change them per banner block. */
export const bannerDefaults = {
  operational: { label: 'Operational', text: 'All systems are operational' },
  degraded: { label: 'Degraded performance', text: 'Some systems are experiencing degraded performance' },
  partial: { label: 'Partial outage', text: 'Some systems are experiencing partial outages' },
  major: { label: 'Major outage', text: 'Major system outage in progress' },
  maintenance: { label: 'Maintenance', text: 'Scheduled maintenance in progress' },
} as const

export type BannerStatus = keyof typeof bannerDefaults

/** The simplified drawing of a block in the editor's block picker (public/block-previews). */
const preview = (slug: string) => ({ thumbnail: { url: `/block-previews/${slug}.svg`, alt: `Preview of the ${slug} block` } })

/**
 * Bounds of the numeric block options. The loaders clamp to them as well, because Payload
 * does not validate drafts and a preview renders whatever was autosaved.
 */
export const blockLimits = {
  maintenances: { min: 1, max: 50, fallback: 10 },
  incidentDays: { min: 1, max: 30, fallback: 5 },
  blocksPerPage: 30,
} as const

export function clamp(value: unknown, { min, max, fallback }: { min: number; max: number; fallback: number }): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : fallback
  return Math.min(Math.max(n, min), max)
}

/** A note inside a block that has nothing, or little, to configure. */
const note = (name: string, text: string): Field => ({
  name,
  type: 'ui',
  admin: {
    components: {
      Field: { path: '@/components/admin/BlockNote#BlockNote', clientProps: { text } },
    },
  },
})

const StatusBanner: Block = {
  slug: 'statusBanner',
  // A block called "services" would otherwise share its GraphQL type name with the collection
  graphQL: { singularName: 'StatusBannerBlock' },
  labels: { singular: 'Status Banner', plural: 'Status Banners' },
  admin: { images: preview('statusBanner'), group: 'Status' },
  fields: [
    note(
      'about',
      'Shows the overall status, which is the worst status of any service. Choose for which statuses the banner appears and what it says. A custom status message under Site Settings → Status Override replaces the text while it is set.',
    ),
    ...(Object.keys(bannerDefaults) as BannerStatus[]).map(
      (status): Field => ({
        name: status,
        type: 'group',
        label: false,
        fields: [
          {
            type: 'row',
            fields: [
              {
                name: 'show',
                type: 'checkbox',
                defaultValue: true,
                label: `Show for: ${bannerDefaults[status].label}`,
                admin: { width: '30%', style: { alignSelf: 'flex-end' } },
              },
              {
                name: 'text',
                type: 'text',
                defaultValue: bannerDefaults[status].text,
                label: 'Text',
                admin: {
                  width: '70%',
                  placeholder: bannerDefaults[status].text,
                  condition: (_, siblingData) => siblingData?.show !== false,
                },
              },
            ],
          },
        ],
      }),
    ),
  ],
}

const ServicesBlock: Block = {
  slug: 'services',
  graphQL: { singularName: 'ServicesBlock' },
  labels: { singular: 'Services', plural: 'Services' },
  admin: { images: preview('services'), group: 'Status' },
  fields: [
    {
      name: 'groups',
      type: 'relationship',
      relationTo: 'service-groups',
      hasMany: true,
      label: 'Service Groups',
      admin: { description: 'Limit this block to selected groups. Leave empty to show all.' },
    },
    {
      name: 'expand',
      type: 'select',
      defaultValue: 'auto',
      required: true,
      label: 'Expand groups',
      options: [
        { label: 'Only groups with an issue', value: 'auto' },
        { label: 'All groups', value: 'all' },
        { label: 'No groups', value: 'none' },
      ],
    },
  ],
}

const Legend: Block = {
  slug: 'legend',
  graphQL: { singularName: 'LegendBlock' },
  labels: { singular: 'Status Legend', plural: 'Status Legends' },
  admin: { images: preview('legend'), group: 'Status' },
  fields: [note('about', 'Explains the status icons. Nothing to configure.')],
}

const MaintenancesBlock: Block = {
  slug: 'maintenances',
  graphQL: { singularName: 'MaintenancesBlock' },
  labels: { singular: 'Scheduled Maintenance', plural: 'Scheduled Maintenance' },
  admin: { images: preview('maintenances'), group: 'Status' },
  fields: [
    { name: 'heading', type: 'text', defaultValue: 'Scheduled Maintenance' },
    {
      name: 'limit',
      type: 'number',
      defaultValue: blockLimits.maintenances.fallback,
      min: blockLimits.maintenances.min,
      max: blockLimits.maintenances.max,
      admin: { description: 'Hidden while there is no maintenance to show.' },
    },
  ],
}

const IncidentHistory: Block = {
  slug: 'incidentHistory',
  graphQL: { singularName: 'IncidentHistoryBlock' },
  labels: { singular: 'Recent Incidents', plural: 'Recent Incidents' },
  admin: { images: preview('incidentHistory'), group: 'Status' },
  fields: [
    { name: 'heading', type: 'text', defaultValue: 'Past Incidents' },
    {
      name: 'days',
      type: 'number',
      defaultValue: blockLimits.incidentDays.fallback,
      min: blockLimits.incidentDays.min,
      max: blockLimits.incidentDays.max,
      admin: { description: 'How many days back to list, including today.' },
    },
    { name: 'showHistoryLink', type: 'checkbox', defaultValue: true, label: 'Link to the incident history' },
  ],
}

const RichTextBlock: Block = {
  slug: 'richText',
  graphQL: { singularName: 'RichTextBlock' },
  labels: { singular: 'Text', plural: 'Texts' },
  admin: { images: preview('richText'), group: 'Content' },
  fields: [{ name: 'content', type: 'richText', required: true }],
}

const SubscribeBlock: Block = {
  slug: 'subscribe',
  graphQL: { singularName: 'SubscribeBlock' },
  labels: { singular: 'Subscribe', plural: 'Subscribe' },
  admin: { images: preview('subscribe'), group: 'Content' },
  fields: [
    { name: 'heading', type: 'text', defaultValue: 'Stay informed' },
    {
      name: 'text',
      type: 'textarea',
      defaultValue: 'Get notified about incidents and scheduled maintenance.',
    },
  ],
}

const BackLink: Block = {
  slug: 'backLink',
  graphQL: { singularName: 'BackLinkBlock' },
  labels: { singular: 'Back Link', plural: 'Back Links' },
  admin: { images: preview('backLink'), group: 'Content' },
  fields: [
    { name: 'label', type: 'text', defaultValue: 'Back to status', required: true },
    { name: 'showCopyLink', type: 'checkbox', defaultValue: false, label: 'Show a "Copy link" button' },
  ],
}

const IncidentSummary: Block = {
  slug: 'incidentSummary',
  graphQL: { singularName: 'IncidentSummaryBlock' },
  labels: { singular: 'Incident Summary', plural: 'Incident Summaries' },
  admin: { images: preview('incidentSummary'), group: 'Incident' },
  fields: [
    note('about', 'Title, state, report and resolve dates and affected services of the incident. Nothing to configure.'),
  ],
}

const IncidentUpdates: Block = {
  slug: 'incidentUpdates',
  graphQL: { singularName: 'IncidentUpdatesBlock' },
  labels: { singular: 'Incident Updates', plural: 'Incident Updates' },
  admin: { images: preview('incidentUpdates'), group: 'Incident' },
  fields: [{ name: 'heading', type: 'text', defaultValue: 'Updates' }],
}

const MaintenanceSummary: Block = {
  slug: 'maintenanceSummary',
  graphQL: { singularName: 'MaintenanceSummaryBlock' },
  labels: { singular: 'Maintenance Summary', plural: 'Maintenance Summaries' },
  admin: { images: preview('maintenanceSummary'), group: 'Maintenance' },
  fields: [
    note(
      'about',
      'Title, state, schedule, description and affected services of the maintenance. Nothing to configure.',
    ),
  ],
}

const MaintenanceUpdates: Block = {
  slug: 'maintenanceUpdates',
  graphQL: { singularName: 'MaintenanceUpdatesBlock' },
  labels: { singular: 'Maintenance Updates', plural: 'Maintenance Updates' },
  admin: { images: preview('maintenanceUpdates'), group: 'Maintenance' },
  fields: [{ name: 'heading', type: 'text', defaultValue: 'Updates' }],
}

const HistoryWeek: Block = {
  slug: 'historyWeek',
  graphQL: { singularName: 'HistoryWeekBlock' },
  labels: { singular: 'Week of Incidents', plural: 'Weeks of Incidents' },
  admin: { images: preview('historyWeek'), group: 'History' },
  fields: [{ name: 'heading', type: 'text', defaultValue: 'Incident History' }],
}

export const blockConfigs: Block[] = [
  StatusBanner,
  ServicesBlock,
  Legend,
  MaintenancesBlock,
  IncidentHistory,
  RichTextBlock,
  SubscribeBlock,
  BackLink,
  IncidentSummary,
  IncidentUpdates,
  MaintenanceSummary,
  MaintenanceUpdates,
  HistoryWeek,
]

export const pageTypes = ['home', 'incident', 'maintenance', 'history', 'page'] as const
export type PageType = (typeof pageTypes)[number]

/** Blocks that work on every page. */
const generalBlocks = ['statusBanner', 'services', 'legend', 'maintenances', 'incidentHistory', 'richText', 'subscribe', 'backLink']

/** Blocks that need the incident, maintenance or week the page is about. */
const contextBlocks: Record<PageType, string[]> = {
  home: [],
  page: [],
  incident: ['incidentSummary', 'incidentUpdates'],
  maintenance: ['maintenanceSummary', 'maintenanceUpdates'],
  history: ['historyWeek'],
}

export function allowedBlocks(type: PageType | null | undefined): string[] {
  return [...generalBlocks, ...(contextBlocks[type ?? 'page'] ?? [])]
}
