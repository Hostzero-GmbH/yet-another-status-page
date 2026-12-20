import type { PageType } from './configs'

/**
 * Default pages
 *
 * The layout every install starts with. It reproduces the fixed pages of versions before
 * composable pages, so an upgrade looks the same until someone edits a page. Also used as
 * a fallback when a system page has been deleted.
 */

export type SystemPageType = Exclude<PageType, 'page'>

interface DefaultPage {
  title: string
  layout: Array<{ blockType: string } & Record<string, unknown>>
}

export const defaultPages: Record<SystemPageType, DefaultPage> = {
  home: {
    title: 'System Status',
    layout: [
      { blockType: 'statusBanner' },
      { blockType: 'services', expand: 'auto' },
      { blockType: 'legend' },
      { blockType: 'maintenances', heading: 'Scheduled Maintenance', limit: 10 },
      { blockType: 'incidentHistory', heading: 'Past Incidents', days: 5, showHistoryLink: true },
    ],
  },
  incident: {
    title: 'Incident Details',
    layout: [
      { blockType: 'backLink', label: 'Back to status', showCopyLink: true },
      { blockType: 'incidentSummary' },
      { blockType: 'incidentUpdates', heading: 'Updates' },
    ],
  },
  maintenance: {
    title: 'Maintenance Details',
    layout: [
      { blockType: 'backLink', label: 'Back to status', showCopyLink: true },
      { blockType: 'maintenanceSummary' },
      { blockType: 'maintenanceUpdates', heading: 'Updates' },
    ],
  },
  history: {
    title: 'Incident History',
    layout: [
      { blockType: 'backLink', label: 'Back to current status', showCopyLink: false },
      { blockType: 'historyWeek', heading: 'Incident History' },
    ],
  },
}

export const systemPageTypes = Object.keys(defaultPages) as SystemPageType[]

/** Paths that a custom page cannot take because the app serves something else there. */
export const reservedSlugs = [
  ...systemPageTypes,
  'i',
  'm',
  'admin',
  'api',
  'unsubscribe',
  'feed.atom',
  'maintenances.ics',
  'robots.txt',
  'block-previews',
  'media',
  '_next',
]
