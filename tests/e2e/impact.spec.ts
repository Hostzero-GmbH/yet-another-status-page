import { test, expect } from '@playwright/test'
import { createIncident, createService, createServiceGroup } from '../utils/payload-helpers'

/**
 * Incident Impact
 *
 * An incident with an impact sets the status of its affected services while it is open,
 * and gives them back when it is resolved.
 */
const API = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000'

async function api(method: string, path: string, body?: unknown) {
  const response = await fetch(`${API}/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  return { status: response.status, json: await response.json() }
}

const serviceStatus = async (id: number) => (await api('GET', `/services/${id}?depth=0`)).json.status

const update = (status: 'investigating' | 'identified' | 'monitoring' | 'resolved') => ({ status, message: `Now ${status}`, createdAt: new Date().toISOString() })

async function twoServices() {
  const uid = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const group = await createServiceGroup({ name: `Impact Group ${uid}`, slug: `impact-group-${uid}` })
  const a = await createService({ name: `Impact A ${uid}`, slug: `impact-a-${uid}`, group: group.id })
  const b = await createService({ name: `Impact B ${uid}`, slug: `impact-b-${uid}`, group: group.id })
  return { uid, a, b }
}

test.describe('Incident impact', () => {
  test('sets the affected services while open and restores them on resolve', async ({ page }) => {
    const { uid, a, b } = await twoServices()
    const incident = await createIncident({
      title: `Impact ${uid}`,
      affectedServices: [a.id],
      impact: 'major',
      updates: [update('investigating')],
    })
    expect(await serviceStatus(a.id)).toBe('major')
    expect(await serviceStatus(b.id)).toBe('operational')

    // Visitors see it on the status page without anyone editing the service
    await page.goto('/')
    const row = page.locator('div.justify-between', { hasText: `Impact A ${uid}` }).last()
    await expect(row).toContainText('Major Outage')

    // A further update that does not resolve keeps the status
    await api('PATCH', `/incidents/${incident.id}`, { updates: [update('investigating'), update('monitoring')] })
    expect(await serviceStatus(a.id)).toBe('major')

    // Lowering the impact and widening the services follows on save
    await api('PATCH', `/incidents/${incident.id}`, { impact: 'degraded', affectedServices: [a.id, b.id] })
    expect(await serviceStatus(a.id)).toBe('degraded')
    expect(await serviceStatus(b.id)).toBe('degraded')

    // A service taken off the incident is released
    await api('PATCH', `/incidents/${incident.id}`, { affectedServices: [a.id] })
    expect(await serviceStatus(b.id)).toBe('operational')

    await api('PATCH', `/incidents/${incident.id}`, {
      updates: [update('investigating'), update('monitoring'), update('resolved')],
    })
    expect(await serviceStatus(a.id)).toBe('operational')
  })

  test('a service keeps the worst impact until its last open incident is resolved', async () => {
    const { uid, a } = await twoServices()
    const minor = await createIncident({
      title: `Minor ${uid}`,
      affectedServices: [a.id],
      impact: 'degraded',
      updates: [update('investigating')],
    })
    const outage = await createIncident({
      title: `Outage ${uid}`,
      affectedServices: [a.id],
      impact: 'major',
      updates: [update('investigating')],
    })
    expect(await serviceStatus(a.id)).toBe('major')

    await api('PATCH', `/incidents/${outage.id}`, { updates: [update('investigating'), update('resolved')] })
    expect(await serviceStatus(a.id)).toBe('degraded')

    // Deleting an open incident releases its services as well
    expect((await api('DELETE', `/incidents/${minor.id}`)).status).toBe(200)
    expect(await serviceStatus(a.id)).toBe('operational')
  })

  test('an incident without an impact leaves service status to the editor', async () => {
    const { uid, a } = await twoServices()
    await api('PATCH', `/services/${a.id}`, { status: 'partial' })

    const incident = await createIncident({
      title: `Manual ${uid}`,
      affectedServices: [a.id],
      updates: [update('investigating')],
    })
    expect(await serviceStatus(a.id)).toBe('partial')

    await api('PATCH', `/incidents/${incident.id}`, { updates: [update('investigating'), update('resolved')] })
    expect(await serviceStatus(a.id)).toBe('partial')

    const v1 = await fetch(`${API}/api/v1/incidents/${incident.shortId}`).then((response) => response.json())
    expect(v1.data.impact).toBeNull()
  })

  test('the impact is part of the public API and rejects unknown values', async () => {
    const { uid, a } = await twoServices()
    const incident = await createIncident({
      title: `Public ${uid}`,
      affectedServices: [a.id],
      impact: 'partial',
      updates: [update('investigating'), update('resolved')],
    })
    // Created already resolved: nothing to set
    expect(await serviceStatus(a.id)).toBe('operational')

    const v1 = await fetch(`${API}/api/v1/incidents/${incident.shortId}`).then((response) => response.json())
    expect(v1.data.impact).toBe('partial')

    const invalid = await api('POST', '/incidents', {
      title: `Invalid ${uid}`,
      impact: 'maintenance',
      updates: [update('investigating')],
    })
    expect(invalid.status).toBe(400)
  })
})
