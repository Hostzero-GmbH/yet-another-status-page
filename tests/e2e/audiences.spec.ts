import { test, expect } from '@playwright/test'
import { editorToken } from '../utils/admin-login'

/**
 * Notification Audiences
 *
 * An incident or maintenance notifies all subscribers or a chosen audience. Its notification
 * drafts inherit that audience, and the recipient count reflects it.
 */
const API = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000'

let token: string

async function api(method: string, path: string, body?: unknown) {
  const response = await fetch(`${API}/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `JWT ${token}` },
    body: body ? JSON.stringify(body) : undefined,
  })
  return { status: response.status, json: await response.json() }
}

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

async function create(collection: string, data: Record<string, unknown>) {
  const result = await api('POST', `/${collection}`, data)
  expect(result.status, JSON.stringify(result.json)).toBe(201)
  return result.json.doc
}

const subscriber = (data: Record<string, unknown> = {}) =>
  create('subscribers', { type: 'email', email: `audience-${uid()}@example.test`, verified: true, active: true, ...data })

/** Drafts are created just after the incident is saved, so wait for them. */
async function draftsFor(field: 'relatedIncident' | 'relatedMaintenance', id: number, expected: number, timeout = 15_000) {
  let docs: Array<Record<string, unknown>> = []
  await expect(async () => {
    docs = (await api('GET', `/notifications?where[${field}][equals]=${id}&depth=0&sort=id`)).json.docs
    expect(docs).toHaveLength(expected)
  }).toPass({ timeout })
  return docs
}

const count = async (query: string) => (await api('GET', `/subscribers/count?channel=email&${query}`)).json.count

test.describe('Notification audiences', () => {
  test.beforeAll(async () => {
    token = await editorToken()
  })

  test('drafts inherit the audience of the incident and count only its recipients', async () => {
    const group = await create('subscriber-groups', { name: `Developers ${uid()}` })
    const other = await create('subscriber-groups', { name: `Everyone else ${uid()}` })
    const inGroup = await subscriber({ groups: [group.id] })
    const inBoth = await subscriber({ groups: [group.id, other.id] })
    const inactive = await subscriber({ groups: [group.id], active: false })
    const single = await subscriber()
    await subscriber({ groups: [other.id] })

    const incident = await create('incidents', {
      title: `Targeted incident ${uid()}`,
      audience: 'selected',
      audienceGroups: [group.id],
      updates: [{ status: 'investigating', message: 'Looking into it.' }],
    })

    const [first] = await draftsFor('relatedIncident', incident.id, 1)
    expect(first.audience).toBe('selected')
    expect(first.audienceGroups).toEqual([group.id])
    // Two active members; the inactive one and everybody outside the group are left out
    expect(first.recipientCount).toBe(2)

    // A later update gets a draft with the same audience
    const updated = await api('PATCH', `/incidents/${incident.id}`, {
      updates: [...incident.updates, { status: 'identified', message: 'Found it.' }],
    })
    expect(updated.status).toBe(200)
    const [, second] = await draftsFor('relatedIncident', incident.id, 2)
    expect(second.audienceGroups).toEqual([group.id])

    // One draft can go to a different audience. A subscriber chosen individually who is
    // also in a chosen group counts once.
    const widened = await api('PATCH', `/notifications/${second.id}`, {
      audienceSubscribers: [single.id, inBoth.id],
    })
    expect(widened.status).toBe(200)
    expect((await api('GET', `/notifications/${second.id}?depth=0`)).json.recipientCount).toBe(3)

    // The count for a form that is not saved yet follows the same rule
    expect(await count(`audience=selected&groups=${group.id}`)).toBe(2)
    expect(await count(`audience=selected&groups=${group.id},${other.id}`)).toBe(3)
    expect(await count(`audience=selected&subscribers=${single.id},${inGroup.id},${inactive.id}`)).toBe(2)
    expect(await count('audience=selected')).toBe(0)
    expect(await count('audience=all')).toBeGreaterThanOrEqual(4)
  })

  test('an incident without a choice notifies all subscribers, as before', async () => {
    const incident = await create('incidents', {
      title: `Untargeted incident ${uid()}`,
      updates: [{ status: 'investigating', message: 'Looking into it.' }],
    })
    expect(incident.audience).toBe('all')

    const [draft] = await draftsFor('relatedIncident', incident.id, 1)
    expect(draft.audience).toBe('all')
    expect(draft.audienceGroups ?? []).toEqual([])
  })

  test('a maintenance hands its audience to its draft too', async () => {
    const person = await subscriber()
    // Another spec deletes all maintenances when it starts. If that hits the one created
    // here, try again with a new one.
    await expect(async () => {
      const maintenance = await create('maintenances', {
        title: `Targeted maintenance ${uid()}`,
        scheduledStartAt: new Date(Date.now() + 86_400_000).toISOString(),
        audience: 'selected',
        audienceSubscribers: [person.id],
      })

      const [draft] = await draftsFor('relatedMaintenance', maintenance.id, 1, 5_000)
      expect(draft.audience).toBe('selected')
      expect(draft.audienceSubscribers).toEqual([person.id])
      expect(draft.recipientCount).toBe(1)
    }).toPass({ timeout: 30_000 })
  })

  test('a chosen audience needs someone in it', async () => {
    const refused = await api('POST', '/incidents', {
      title: `Nobody ${uid()}`,
      audience: 'selected',
      updates: [{ status: 'investigating', message: 'Looking into it.' }],
    })
    expect(refused.status).toBe(400)
    expect(JSON.stringify(refused.json)).toContain('Choose at least one group or subscriber')
  })

  test('a draft whose only group was deleted is not sent, and not sent to everyone', async () => {
    const group = await create('subscriber-groups', { name: `Short lived ${uid()}` })
    await subscriber({ groups: [group.id] })
    const incident = await create('incidents', {
      title: `Orphaned audience ${uid()}`,
      audience: 'selected',
      audienceGroups: [group.id],
      updates: [{ status: 'investigating', message: 'Looking into it.' }],
    })
    const [draft] = await draftsFor('relatedIncident', incident.id, 1)

    expect((await api('DELETE', `/subscriber-groups/${group.id}`)).status).toBe(200)

    const after = (await api('GET', `/notifications/${draft.id}?depth=0`)).json
    expect(after.audience).toBe('selected')
    expect(after.audienceGroups ?? []).toEqual([])
    expect(after.recipientCount).toBe(0)

    const sent = await api('POST', '/notifications/send-from-collection', { notificationId: draft.id })
    expect(sent.status).toBe(400)
    expect(sent.json.error).toContain('no recipients')
    expect((await api('GET', `/notifications/${draft.id}?depth=0`)).json.status).toBe('draft')
  })
})
