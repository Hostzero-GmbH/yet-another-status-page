import { describe, expect, it } from 'vitest'
import { audienceIsEmpty, countRecipients, recipientsWhere, resolveAudience } from './recipients'

const base = [{ active: { equals: true } }, { type: { equals: 'email' } }]

describe('resolveAudience', () => {
  it('means all subscribers when nothing is set, as before audiences existed', () => {
    const all = { audience: 'all', audienceGroups: [], audienceSubscribers: [] }
    expect(resolveAudience(undefined)).toEqual(all)
    expect(resolveAudience({})).toEqual(all)
    expect(resolveAudience({ audience: null })).toEqual(all)
  })

  it('ignores leftover choices once the audience is all subscribers', () => {
    expect(resolveAudience({ audience: 'all', audienceGroups: [1] }).audienceGroups).toEqual([])
  })

  it('reduces populated documents to ids and drops duplicates', () => {
    expect(
      resolveAudience({ audience: 'selected', audienceGroups: [1, { id: 1 }, { id: 2 }, null], audienceSubscribers: [7, 7] }),
    ).toEqual({ audience: 'selected', audienceGroups: [1, 2], audienceSubscribers: [7] })
  })
})

describe('recipientsWhere', () => {
  it('reaches every active subscriber of the type by default', () => {
    expect(recipientsWhere({}, 'email')).toEqual({ and: base })
    expect(recipientsWhere({ audience: 'all' }, 'sms')).toEqual({
      and: [{ active: { equals: true } }, { type: { equals: 'sms' } }],
    })
  })

  it('narrows to the members of the chosen groups', () => {
    expect(recipientsWhere({ audience: 'selected', audienceGroups: [1, 2] }, 'email')).toEqual({
      and: [...base, { or: [{ groups: { in: [1, 2] } }] }],
    })
  })

  it('adds individually chosen subscribers in the same query, so nobody is counted twice', () => {
    expect(recipientsWhere({ audience: 'selected', audienceGroups: [1], audienceSubscribers: [7] }, 'email')).toEqual({
      and: [...base, { or: [{ groups: { in: [1] } }, { id: { in: [7] } }] }],
    })
  })

  it('still requires the subscriber to be active and of the right type', () => {
    const where = recipientsWhere({ audience: 'selected', audienceSubscribers: [7] }, 'email')
    expect(where?.and?.slice(0, 2)).toEqual(base)
  })

  it('reaches nobody when the chosen audience is empty, never everybody', () => {
    expect(recipientsWhere({ audience: 'selected' }, 'email')).toBeNull()
    expect(recipientsWhere({ audience: 'selected', audienceGroups: [], audienceSubscribers: [] }, 'sms')).toBeNull()
  })
})

describe('audienceIsEmpty', () => {
  it('is true only for a chosen audience without anyone in it', () => {
    expect(audienceIsEmpty({ audience: 'selected' })).toBe(true)
    expect(audienceIsEmpty({ audience: 'selected', audienceGroups: [1] })).toBe(false)
    expect(audienceIsEmpty({ audience: 'all' })).toBe(false)
    expect(audienceIsEmpty(null)).toBe(false)
  })
})

describe('countRecipients', () => {
  const payload = (totals: Record<string, number>) => {
    const calls: string[] = []
    return {
      calls,
      count: async ({ where }: { where: { and: Array<{ type?: { equals: string } }> } }) => {
        const type = where.and[1].type!.equals
        calls.push(type)
        return { totalDocs: totals[type] }
      },
    }
  }

  it('adds up the channels of the notification', async () => {
    const fake = payload({ email: 3, sms: 2 })
    expect(await countRecipients(fake as never, {}, 'both')).toBe(5)
    expect(await countRecipients(fake as never, {}, 'email')).toBe(3)
    expect(await countRecipients(fake as never, {}, 'sms')).toBe(2)
  })

  it('does not query at all for an empty audience', async () => {
    const fake = payload({ email: 3, sms: 2 })
    expect(await countRecipients(fake as never, { audience: 'selected' }, 'both')).toBe(0)
    expect(fake.calls).toEqual([])
  })
})
