import { describe, expect, it } from 'vitest'
import { maintenanceDurationText, resolveScheduledStatus } from './maintenances'

const now = new Date('2026-06-01T12:00:00Z')
const schedule = {
  scheduledStartAt: '2026-06-01T11:00:00Z',
  scheduledEndAt: '2026-06-01T13:00:00Z',
  autoStartOnSchedule: true,
  autoCompleteOnSchedule: true,
}

describe('resolveScheduledStatus', () => {
  it('starts an upcoming maintenance once its start time has passed', () => {
    expect(resolveScheduledStatus({ ...schedule, status: 'upcoming' }, now)).toBe('in_progress')
  })

  it('does nothing before the start time', () => {
    expect(resolveScheduledStatus({ ...schedule, status: 'upcoming' }, new Date('2026-06-01T10:00:00Z'))).toBeNull()
  })

  it('completes after the end time, straight from upcoming too', () => {
    const later = new Date('2026-06-01T14:00:00Z')
    expect(resolveScheduledStatus({ ...schedule, status: 'in_progress' }, later)).toBe('completed')
    expect(resolveScheduledStatus({ ...schedule, status: 'upcoming' }, later)).toBe('completed')
  })

  it('respects the auto flags', () => {
    expect(resolveScheduledStatus({ ...schedule, status: 'upcoming', autoStartOnSchedule: false }, now)).toBeNull()
  })

  it('never leaves a terminal state', () => {
    const later = new Date('2026-06-01T14:00:00Z')
    expect(resolveScheduledStatus({ ...schedule, status: 'cancelled' }, later)).toBeNull()
    expect(resolveScheduledStatus({ ...schedule, status: 'completed' }, later)).toBeNull()
  })
})

describe('maintenanceDurationText', () => {
  it('prefers the free-text duration', () => {
    expect(maintenanceDurationText({ ...schedule, duration: 'about an hour' })).toBe('about an hour')
  })

  it('derives the duration from the schedule', () => {
    expect(maintenanceDurationText(schedule)).toBe('~2 hours')
    expect(maintenanceDurationText({ ...schedule, scheduledEndAt: '2026-06-01T12:00:00Z' })).toBe('~1 hour')
  })

  it('is empty without an end time', () => {
    expect(maintenanceDurationText({ scheduledStartAt: schedule.scheduledStartAt })).toBe('')
  })
})
