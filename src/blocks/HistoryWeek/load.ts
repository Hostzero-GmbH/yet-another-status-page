import {
  addZonedDays,
  dateFromSlug,
  endOfZonedDay,
  formatDateSlug,
  formatShortDate,
  getWeekStart,
  startOfZonedDay,
  type DateTimeConfig,
} from '@/lib/datetime'
import { getCachedPayload } from '@/lib/payload'
import { groupIncidentsByDay, type TimelineDay } from '../shared'

export interface WeekData {
  weekStart: string
  weekEnd: string
  days: TimelineDay[]
  prevWeekSlug: string
  nextWeekSlug: string | null
  /** The running week is shown on the home page, so its history page redirects. */
  isCurrentWeek: boolean
  previousWeekSlug: string
}

export interface WeekBounds {
  weekStart: Date
  weekEnd: Date
  prevWeekSlug: string
  nextWeekSlug: string | null
  isCurrentWeek: boolean
  previousWeekSlug: string
}

/** Start, end and neighbours of the week a date slug falls into, or null for an invalid slug. */
export function weekBounds(dateSlug: string, dt: DateTimeConfig, now = new Date()): WeekBounds | null {
  const parsed = dateFromSlug(dateSlug, dt.timezone)
  if (!parsed) return null

  const weekStart = getWeekStart(parsed, dt.weekStartsOn, dt.timezone)
  const currentWeekStart = getWeekStart(now, dt.weekStartsOn, dt.timezone)
  const nextWeekStart = addZonedDays(weekStart, 7, dt.timezone)
  const slug = (date: Date) => formatDateSlug(date, dt.timezone)

  return {
    weekStart,
    weekEnd: addZonedDays(weekStart, 6, dt.timezone),
    prevWeekSlug: slug(addZonedDays(weekStart, -7, dt.timezone)),
    nextWeekSlug: nextWeekStart < currentWeekStart ? slug(nextWeekStart) : null,
    isCurrentWeek: slug(weekStart) === slug(currentWeekStart),
    previousWeekSlug: slug(addZonedDays(currentWeekStart, -7, dt.timezone)),
  }
}

export async function loadWeek(dateSlug: string, dt: DateTimeConfig): Promise<WeekData | null> {
  const bounds = weekBounds(dateSlug, dt)
  if (!bounds) return null

  const payload = await getCachedPayload()
  const incidents = await payload.find({
    collection: 'incidents',
    where: {
      createdAt: {
        greater_than_equal: startOfZonedDay(bounds.weekStart, dt.timezone).toISOString(),
        less_than_equal: endOfZonedDay(bounds.weekEnd, dt.timezone).toISOString(),
      },
    },
    sort: '-createdAt',
    limit: 500,
    depth: 1,
  })

  // Newest day first, like every other timeline
  const days = Array.from({ length: 7 }, (_, i) => addZonedDays(bounds.weekStart, 6 - i, dt.timezone))

  return {
    weekStart: formatShortDate(bounds.weekStart, dt),
    weekEnd: formatShortDate(bounds.weekEnd, dt),
    days: groupIncidentsByDay(incidents.docs, days, dt),
    prevWeekSlug: bounds.prevWeekSlug,
    nextWeekSlug: bounds.nextWeekSlug,
    isCurrentWeek: bounds.isCurrentWeek,
    previousWeekSlug: bounds.previousWeekSlug,
  }
}
