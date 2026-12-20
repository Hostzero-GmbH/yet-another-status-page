import { cache } from 'react'
import { addZonedDays, startOfZonedDay, type DateTimeConfig } from '@/lib/datetime'
import { getCachedPayload } from '@/lib/payload'
import { groupIncidentsByDay } from '../shared'

/** The last `days` days, today first. */
export function recentDays(days: number, dt: DateTimeConfig, now = new Date()): Date[] {
  return Array.from({ length: days }, (_, i) => addZonedDays(now, -i, dt.timezone))
}

/** Cached per request, so the same block twice on a page costs one query. */
export const loadRecentIncidentDays = cache(async (days: number, dt: DateTimeConfig) => {
  const dates = recentDays(days, dt)
  const payload = await getCachedPayload()
  const incidents = await payload.find({
    collection: 'incidents',
    where: {
      createdAt: { greater_than_equal: startOfZonedDay(dates[dates.length - 1], dt.timezone).toISOString() },
    },
    sort: '-createdAt',
    limit: 200,
    depth: 1,
  })
  return groupIncidentsByDay(incidents.docs, dates, dt)
})
