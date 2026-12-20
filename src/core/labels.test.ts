import { describe, expect, it } from 'vitest'
import { incidentStatusOptions } from './incidents'
import { labelDefaults, labelFor, resolveLabels } from './labels'
import { maintenanceStatusOptions } from './maintenances'

describe('status labels', () => {
  it('fall back to the defaults when nothing is configured', () => {
    expect(resolveLabels(undefined)).toEqual(labelDefaults)
    expect(resolveLabels({ statusLabels: null })).toEqual(labelDefaults)
  })

  it('use the configured names and keep defaults for empty ones', () => {
    const labels = resolveLabels({
      statusLabels: { service: { degraded: 'Slow', major: '  ' }, incident: { ongoing: 'Open' } },
    })
    expect(labels.service.degraded).toBe('Slow')
    expect(labels.service.major).toBe(labelDefaults.service.major)
    expect(labels.incident.ongoing).toBe('Open')
    expect(labels.maintenance).toEqual(labelDefaults.maintenance)
  })

  it('cover every incident and maintenance state the admin offers', () => {
    for (const { value } of incidentStatusOptions) expect(labelDefaults.incident[value]).toBeTruthy()
    for (const { value } of maintenanceStatusOptions) expect(labelDefaults.maintenance[value]).toBeTruthy()
  })

  it('show unknown values as they are', () => {
    expect(labelFor(labelDefaults.incident, 'resolved')).toBe('Resolved')
    expect(labelFor(labelDefaults.incident, 'postmortem')).toBe('postmortem')
    expect(labelFor(labelDefaults.incident, null, 'Update')).toBe('Update')
  })
})
