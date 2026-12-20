import { getCachedPayload, getSettings } from '@/lib/payload'
import { ACTIVE_MAINTENANCE_WHERE } from '@/delivery/api/v1/queries'
import { renderIcs } from '@/delivery/feeds/ical'
import { robotsHeaders } from '@/lib/robots'
import { handle, text } from '@/delivery/api/v1/respond'

export const dynamic = 'force-dynamic'

const HISTORY_DAYS = 30

export const GET = handle(async (request) => {
  const payload = await getCachedPayload()
  const since = new Date(Date.now() - HISTORY_DAYS * 86400 * 1000).toISOString()

  const [settings, maintenances] = await Promise.all([
    getSettings(),
    payload.find({
      collection: 'maintenances',
      where: { or: [ACTIVE_MAINTENANCE_WHERE, { scheduledStartAt: { greater_than_equal: since } }] },
      sort: 'scheduledStartAt',
      depth: 1,
      limit: 200,
    }),
  ])

  return text(request, renderIcs(settings.siteName, maintenances.docs), 'text/calendar; charset=utf-8', 'public, max-age=300', robotsHeaders(settings))
})
