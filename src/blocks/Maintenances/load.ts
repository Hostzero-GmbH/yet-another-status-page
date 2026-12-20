import { cache } from 'react'
import type { Maintenance, Setting } from '@/payload-types'
import type { MaintenanceItem } from '@/components/status/MaintenanceCard'
import { maintenanceDurationText } from '@/core/maintenances'
import { visibleMaintenanceWhere } from '@/core/status'
import { formatDateTime, formatTime, type DateTimeConfig } from '@/lib/datetime'
import { getCachedPayload } from '@/lib/payload'
import { serviceNames } from '../shared'

export function toMaintenanceItem(m: Maintenance, dt: DateTimeConfig): MaintenanceItem {
  return {
    id: String(m.id),
    shortId: m.shortId || '',
    title: m.title,
    description: m.description,
    scheduledAt: formatDateTime(new Date(m.scheduledStartAt), dt),
    duration: maintenanceDurationText(m),
    affectedServices: serviceNames(m.affectedServices),
    status: m.status,
    updates: (m.updates || [])
      .map((update, index) => ({
        id: `${m.id}-update-${index}`,
        status: update.status,
        message: update.message || '',
        timestamp: formatTime(new Date(update.createdAt), dt),
      }))
      .reverse(),
  }
}

/** Cached per request, so the same block twice on a page costs one query. */
export const loadVisibleMaintenances = cache(async (settings: Setting, dt: DateTimeConfig, limit: number) => {
  const payload = await getCachedPayload()
  const result = await payload.find({
    collection: 'maintenances',
    where: visibleMaintenanceWhere(settings),
    sort: 'scheduledStartAt',
    limit,
    depth: 1,
  })
  return result.docs.map((m) => toMaintenanceItem(m, dt))
})
