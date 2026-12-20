import { describe, expect, it } from 'vitest'
import { isTemplatedCollection, templateTargets, templateValues } from './templates'

const now = new Date('2026-03-01T10:00:00.000Z')

describe('templateValues', () => {
  const incidentTemplate = {
    id: 7,
    name: 'API outage',
    title: 'API requests are failing',
    affectedServices: [3, { id: 4, name: 'populated' }],
    updates: [
      { id: 'row-a', status: 'investigating', message: 'Looking into it.', createdAt: '2025-01-01T00:00:00.000Z' },
      { id: 'row-b', status: 'identified', message: 'Found it.' },
    ],
    status: 'resolved',
    shortId: 'abc',
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
  }

  it('takes only the fields a template is meant to fill', () => {
    const values = templateValues('incidents', incidentTemplate, now)
    expect(Object.keys(values).sort()).toEqual(['affectedServices', 'title', 'updates'])
  })

  it('never carries row ids over, so one template can be used many times', () => {
    const values = templateValues('incidents', incidentTemplate, now)
    for (const update of values.updates as Array<Record<string, unknown>>) expect(update).not.toHaveProperty('id')
  })

  it('dates updates at the time of use, not when the template was written', () => {
    const values = templateValues('incidents', incidentTemplate, now)
    expect(values.updates).toEqual([
      { status: 'investigating', message: 'Looking into it.', createdAt: now.toISOString() },
      { status: 'identified', message: 'Found it.', createdAt: now.toISOString() },
    ])
  })

  it('passes relationships as ids', () => {
    expect(templateValues('incidents', incidentTemplate, now).affectedServices).toEqual([3, 4])
  })

  it('leaves out empty fields, so they do not wipe what the editor already typed', () => {
    const values = templateValues('incidents', { name: 'Only a text', title: '', affectedServices: [], updates: null }, now)
    expect(values).toEqual({})
  })

  it('does not set the status of a maintenance, which is derived', () => {
    const values = templateValues(
      'maintenances',
      { name: 'DB', title: 'Database upgrade', duration: '~1 hour', autoCompleteOnSchedule: false, status: 'completed', updates: [{ status: 'completed' }] },
      now,
    )
    expect(values).toEqual({ title: 'Database upgrade', duration: '~1 hour', autoCompleteOnSchedule: false })
  })
})

describe('audience in a template', () => {
  it('is taken as a whole when the template chooses one', () => {
    const values = templateValues(
      'incidents',
      { name: 'Devs', audience: 'selected', audienceGroups: [{ id: 2, name: 'Developers' }], audienceSubscribers: null },
      now,
    )
    expect(values).toEqual({ audience: 'selected', audienceGroups: [2], audienceSubscribers: [] })
  })

  it('leaves the form alone when the template notifies all subscribers', () => {
    const values = templateValues('maintenances', { name: 'Any', audience: 'all', audienceGroups: [2], duration: '1h' }, now)
    expect(values).toEqual({ duration: '1h' })
  })
})

describe('template targets', () => {
  it('exist for incidents and maintenances only', () => {
    expect(Object.keys(templateTargets)).toEqual(['incidents', 'maintenances'])
    expect(isTemplatedCollection('incidents')).toBe(true)
    expect(isTemplatedCollection('pages')).toBe(false)
    expect(isTemplatedCollection(undefined)).toBe(false)
  })

  it('never include fields the system sets itself', () => {
    for (const target of Object.values(templateTargets)) {
      for (const field of ['status', 'shortId', 'resolvedAt', 'scheduledStartAt', 'scheduledEndAt', 'id']) {
        expect(target.fields as readonly string[]).not.toContain(field)
      }
    }
  })
})
