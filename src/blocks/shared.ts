import type { Incident } from '@/payload-types'
import { getIncidentStatus } from '@/core/incidents'
import type { ServiceStatus } from '@/core/status'
import { formatDate, formatDateSlug, formatTime, type DateTimeConfig } from '@/lib/datetime'
import type { IncidentStatus } from '@/core/incidents'

/** Names of related services, whether the relation is populated or just an id. */
export function serviceNames(services: Array<number | { name: string }> | null | undefined): string[] {
  return (services || []).map((s) => (typeof s === 'object' && s !== null ? s.name : String(s)))
}

export interface TimelineIncident {
  id: string
  shortId: string
  title: string
  status: ServiceStatus
  updates: Array<{ id: string; status: IncidentStatus; message: string; timestamp: string }>
}

/** An incident as the timeline shows it: newest update first, times in the site's timezone. */
export function toTimelineIncident(incident: Incident, dt: DateTimeConfig): TimelineIncident {
  return {
    id: String(incident.id),
    shortId: incident.shortId || '',
    title: incident.title,
    status: getIncidentStatus(incident.updates) as ServiceStatus,
    updates: (incident.updates || [])
      .map((update, index) => ({
        id: `${incident.id}-update-${index}`,
        status: update.status as IncidentStatus,
        message: update.message || '',
        timestamp: formatTime(new Date(update.createdAt), dt),
      }))
      .reverse(),
  }
}

export interface TimelineDay {
  date: string
  dateSlug: string
  incidents: TimelineIncident[]
}

/**
 * Sorts incidents into the given days by the day they were reported. Days without incidents
 * are kept, incidents outside the given days are dropped.
 */
export function groupIncidentsByDay(incidents: Incident[], days: Date[], dt: DateTimeConfig): TimelineDay[] {
  const byDay = new Map<string, TimelineDay>()
  for (const day of days) {
    const date = formatDate(day, dt)
    byDay.set(date, { date, dateSlug: formatDateSlug(day, dt.timezone), incidents: [] })
  }
  for (const incident of incidents) {
    byDay.get(formatDate(new Date(incident.createdAt), dt))?.incidents.push(toTimelineIncident(incident, dt))
  }
  return Array.from(byDay.values())
}
