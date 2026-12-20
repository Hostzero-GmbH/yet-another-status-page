import { labelDefaults } from './labels'
import type { ServiceStatus } from './status'

/**
 * Incident impact
 *
 * An incident may carry an impact. While it is open, that impact is the status of the
 * services it affects. A service affected by several open incidents shows the worst one,
 * and goes back to operational when the last of them is resolved. Incidents without an
 * impact leave service status alone, so it can still be set by hand.
 */
export const incidentImpactOptions = [
  { label: labelDefaults.service.degraded, value: 'degraded' },
  { label: labelDefaults.service.partial, value: 'partial' },
  { label: labelDefaults.service.major, value: 'major' },
] as const

export type IncidentImpact = (typeof incidentImpactOptions)[number]['value']

type Id = number | string

export type ImpactSource = {
  status?: string | null
  impact?: IncidentImpact | null
  affectedServices?: Array<Id | { id: Id }> | null
}

const worstFirst: IncidentImpact[] = ['major', 'partial', 'degraded']

const serviceIds = (incident: ImpactSource): Id[] =>
  (incident.affectedServices ?? []).map((service) => (typeof service === 'object' ? service.id : service))

/** What an incident currently sets: an impact per affected service, nothing once resolved. */
export function impactByService(incident: ImpactSource | null | undefined): Map<Id, IncidentImpact> {
  const result = new Map<Id, IncidentImpact>()
  if (!incident?.impact || incident.status === 'resolved') return result
  for (const id of serviceIds(incident)) result.set(id, incident.impact)
  return result
}

/**
 * The services whose status has to be worked out again after an incident changed. Only
 * services for which this incident's own contribution changed are listed, so editing an
 * incident that sets no status (or an old resolved one) never touches a service.
 */
export function servicesToRecompute(
  before: ImpactSource | null | undefined,
  after: ImpactSource | null | undefined,
): Id[] {
  const was = impactByService(before)
  const is = impactByService(after)
  return [...new Set([...was.keys(), ...is.keys()])].filter((id) => was.get(id) !== is.get(id))
}

/** The status of one service, given every open incident that affects it. */
export function serviceStatusFromIncidents(incidents: ImpactSource[], serviceId: Id): ServiceStatus {
  const impacts = new Set(
    incidents.map((incident) => impactByService(incident).get(serviceId)).filter((impact) => impact !== undefined),
  )
  return worstFirst.find((impact) => impacts.has(impact)) ?? 'operational'
}
