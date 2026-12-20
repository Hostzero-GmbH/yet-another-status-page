import { labelDefaults } from './labels'

export const maintenanceStatusOptions = [
  { label: labelDefaults.maintenance.upcoming, value: 'upcoming' },
  { label: labelDefaults.maintenance.in_progress, value: 'in_progress' },
  { label: labelDefaults.maintenance.completed, value: 'completed' },
  { label: labelDefaults.maintenance.cancelled, value: 'cancelled' },
] as const

export type MaintenanceStatus = (typeof maintenanceStatusOptions)[number]['value']

// Valid status transitions for the schedule-driven auto-update
const validTransitions: Record<MaintenanceStatus, MaintenanceStatus[]> = {
  upcoming: ['in_progress', 'completed'],
  in_progress: ['completed'],
  completed: [], // Terminal state
  cancelled: [], // Terminal state
}

function canTransition(from: MaintenanceStatus, to: MaintenanceStatus): boolean {
  return validTransitions[from]?.includes(to) ?? false
}

export interface ScheduleFields {
  status?: MaintenanceStatus | string | null
  scheduledStartAt?: string | null
  scheduledEndAt?: string | null
  autoStartOnSchedule?: boolean | null
  autoCompleteOnSchedule?: boolean | null
}

/** The status the schedule dictates right now, or null when no transition applies. */
export function resolveScheduledStatus(doc: ScheduleFields, now = new Date()): MaintenanceStatus | null {
  const current = doc.status as MaintenanceStatus
  const startTime = doc.scheduledStartAt ? new Date(doc.scheduledStartAt) : null
  const endTime = doc.scheduledEndAt ? new Date(doc.scheduledEndAt) : null

  // Auto-complete takes priority over auto-start
  if (doc.autoCompleteOnSchedule && endTime && now >= endTime && canTransition(current, 'completed')) {
    return 'completed'
  }
  if (doc.autoStartOnSchedule && startTime && now >= startTime && canTransition(current, 'in_progress')) {
    return 'in_progress'
  }
  return null
}

/** The duration shown to visitors: the free-text one if set, else derived from the schedule. */
export function maintenanceDurationText(doc: {
  duration?: string | null
  scheduledStartAt: string
  scheduledEndAt?: string | null
}): string {
  if (doc.duration) return doc.duration
  if (!doc.scheduledEndAt) return ''
  const ms = new Date(doc.scheduledEndAt).getTime() - new Date(doc.scheduledStartAt).getTime()
  const hours = Math.round(ms / (1000 * 60 * 60))
  return `~${hours} hour${hours !== 1 ? 's' : ''}`
}
