import { labelDefaults } from './labels'

export const incidentStatusOptions = [
  { label: labelDefaults.incident.investigating, value: 'investigating' },
  { label: labelDefaults.incident.identified, value: 'identified' },
  { label: labelDefaults.incident.monitoring, value: 'monitoring' },
  { label: labelDefaults.incident.resolved, value: 'resolved' },
] as const

export type IncidentStatus = (typeof incidentStatusOptions)[number]['value']

type UpdateLike = { status?: string | null; createdAt?: string | null }

/** An incident's status is the status of its latest update (updates are stored oldest first). */
export function getIncidentStatus(updates: UpdateLike[] | null | undefined): IncidentStatus {
  if (!updates || updates.length === 0) return 'investigating'
  return (updates[updates.length - 1]?.status as IncidentStatus) || 'investigating'
}

/** Timestamp of the most recent "resolved" update, or null while the incident is open. */
export function getIncidentResolvedAt(updates: UpdateLike[] | null | undefined): string | null {
  if (!updates) return null
  for (let i = updates.length - 1; i >= 0; i--) {
    if (updates[i].status === 'resolved' && updates[i].createdAt) return updates[i].createdAt!
  }
  return null
}
