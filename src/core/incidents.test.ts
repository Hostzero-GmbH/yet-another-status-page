import { describe, expect, it } from 'vitest'
import { getIncidentResolvedAt, getIncidentStatus } from './incidents'

describe('getIncidentStatus', () => {
  it('defaults to investigating', () => {
    expect(getIncidentStatus(null)).toBe('investigating')
    expect(getIncidentStatus([])).toBe('investigating')
  })

  it('takes the status of the latest update', () => {
    expect(getIncidentStatus([{ status: 'investigating' }, { status: 'monitoring' }])).toBe('monitoring')
  })
})

describe('getIncidentResolvedAt', () => {
  it('is null while the incident is open', () => {
    expect(getIncidentResolvedAt([{ status: 'identified', createdAt: '2026-01-01T10:00:00Z' }])).toBeNull()
  })

  it('returns the most recent resolved update', () => {
    expect(
      getIncidentResolvedAt([
        { status: 'resolved', createdAt: '2026-01-01T10:00:00Z' },
        { status: 'investigating', createdAt: '2026-01-01T11:00:00Z' },
        { status: 'resolved', createdAt: '2026-01-01T12:00:00Z' },
      ]),
    ).toBe('2026-01-01T12:00:00Z')
  })
})
