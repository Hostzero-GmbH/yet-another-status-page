import { describe, expect, it } from 'vitest'
import { sendNotificationFromCollectionHandler } from './sendNotification'

/**
 * The handler without a mail server: what matters here is which subscribers it asks for.
 */
function fakePayload(notification: Record<string, unknown>) {
  const queries: unknown[] = []
  const updates: Array<Record<string, unknown>> = []
  return {
    queries,
    updates,
    findGlobal: async () => ({}),
    findByID: async () => notification,
    find: async ({ where }: { where: unknown }) => {
      queries.push(where)
      return { docs: [], hasNextPage: false }
    },
    update: async ({ data }: { data: Record<string, unknown> }) => {
      updates.push(data)
      return data
    },
  }
}

const input = { notificationId: '1', channel: 'both' as const, itemTitle: 'Incident', itemUrl: 'https://status.example.com/i/abc' }
const run = (payload: ReturnType<typeof fakePayload>) =>
  sendNotificationFromCollectionHandler({ input, req: { payload: payload as never } })

describe('sendNotificationFromCollectionHandler', () => {
  it('asks for all active subscribers when the notification has no chosen audience', async () => {
    const payload = fakePayload({ audience: 'all' })
    await run(payload)
    expect(payload.queries).toEqual([
      { and: [{ active: { equals: true } }, { type: { equals: 'email' } }] },
      { and: [{ active: { equals: true } }, { type: { equals: 'sms' } }] },
    ])
  })

  it('asks only for the chosen groups and subscribers, as saved on the notification', async () => {
    const payload = fakePayload({ audience: 'selected', audienceGroups: [2], audienceSubscribers: [9] })
    await run(payload)
    expect(payload.queries).toEqual([
      { and: [{ active: { equals: true } }, { type: { equals: 'email' } }, { or: [{ groups: { in: [2] } }, { id: { in: [9] } }] }] },
      { and: [{ active: { equals: true } }, { type: { equals: 'sms' } }, { or: [{ groups: { in: [2] } }, { id: { in: [9] } }] }] },
    ])
  })

  it('looks nobody up for a chosen audience that is empty', async () => {
    const payload = fakePayload({ audience: 'selected', audienceGroups: [] })
    const result = await run(payload)
    expect(payload.queries).toEqual([])
    expect(result.output).toMatchObject({ emailsSent: 0, smsSent: 0 })
  })
})
