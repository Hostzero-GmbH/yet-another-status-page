import { describe, expect, it } from 'vitest'
import { impactByService, serviceStatusFromIncidents, servicesToRecompute, type ImpactSource } from './impact'

const open: ImpactSource = { status: 'investigating', impact: 'major', affectedServices: [1, { id: 2 }] }

describe('impactByService', () => {
  it('gives every affected service the impact of an open incident', () => {
    expect([...impactByService(open)]).toEqual([[1, 'major'], [2, 'major']])
  })

  it('is empty without an impact, once resolved, or without services', () => {
    expect(impactByService({ ...open, impact: null }).size).toBe(0)
    expect(impactByService({ ...open, status: 'resolved' }).size).toBe(0)
    expect(impactByService({ ...open, affectedServices: null }).size).toBe(0)
    expect(impactByService(null).size).toBe(0)
  })
})

describe('servicesToRecompute', () => {
  it('lists the affected services of a new incident with an impact', () => {
    expect(servicesToRecompute(null, open)).toEqual([1, 2])
  })

  it('lists nothing for an incident without an impact', () => {
    expect(servicesToRecompute(null, { ...open, impact: null })).toEqual([])
    expect(servicesToRecompute({ ...open, impact: null }, { ...open, impact: null, status: 'resolved' })).toEqual([])
  })

  it('lists nothing when only other fields changed', () => {
    expect(servicesToRecompute(open, { ...open, status: 'monitoring' })).toEqual([])
  })

  it('lists the services when the incident is resolved, reopened or deleted', () => {
    const resolved = { ...open, status: 'resolved' }
    expect(servicesToRecompute(open, resolved)).toEqual([1, 2])
    expect(servicesToRecompute(resolved, open)).toEqual([1, 2])
    expect(servicesToRecompute(open, null)).toEqual([1, 2])
  })

  it('lists all services when the impact changes, and only the difference when services change', () => {
    expect(servicesToRecompute(open, { ...open, impact: 'degraded' })).toEqual([1, 2])
    expect(servicesToRecompute(open, { ...open, affectedServices: [2, 3] })).toEqual([1, 3])
  })

  it('never touches services when an old resolved incident is edited', () => {
    const resolved = { ...open, status: 'resolved' }
    expect(servicesToRecompute(resolved, { ...resolved, affectedServices: [1] })).toEqual([])
  })
})

describe('serviceStatusFromIncidents', () => {
  it('is operational when no open incident with an impact affects the service', () => {
    expect(serviceStatusFromIncidents([], 1)).toBe('operational')
    expect(serviceStatusFromIncidents([{ ...open, status: 'resolved' }], 1)).toBe('operational')
    expect(serviceStatusFromIncidents([open], 9)).toBe('operational')
  })

  it('takes the worst impact of the open incidents', () => {
    const minor: ImpactSource = { status: 'identified', impact: 'degraded', affectedServices: [1] }
    const partial: ImpactSource = { status: 'identified', impact: 'partial', affectedServices: [1] }
    expect(serviceStatusFromIncidents([minor, partial], 1)).toBe('partial')
    expect(serviceStatusFromIncidents([minor, open, partial], 1)).toBe('major')
    expect(serviceStatusFromIncidents([minor, { ...open, status: 'resolved' }], 1)).toBe('degraded')
  })
})
