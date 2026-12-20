import { describe, expect, it } from 'vitest'
import { validateAudience } from './audience'

describe('validateAudience', () => {
  it('accepts all subscribers and a chosen audience with someone in it', () => {
    expect(validateAudience('all', { siblingData: {} })).toBe(true)
    expect(validateAudience(undefined, { siblingData: {} })).toBe(true)
    expect(validateAudience('selected', { siblingData: { audienceGroups: [1] } })).toBe(true)
    expect(validateAudience('selected', { siblingData: { audienceSubscribers: [{ id: 3 }] } })).toBe(true)
  })

  it('refuses a chosen audience with nobody in it', () => {
    expect(validateAudience('selected', { siblingData: {} })).toContain('Choose at least one')
    expect(validateAudience('selected', { siblingData: { audienceGroups: [], audienceSubscribers: [] } })).not.toBe(true)
  })

  it('refuses an unknown value', () => {
    expect(validateAudience('nobody', { siblingData: {} })).toBe('Unknown audience')
  })

  it('does not stop a scheduled status change when the audience has become empty', () => {
    expect(validateAudience('selected', { siblingData: {}, req: { context: { skipAutoStatusUpdate: true } } })).toBe(true)
  })
})
