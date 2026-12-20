import { test, expect, type Page } from '@playwright/test'
import { createService, createServiceGroup } from '../utils/payload-helpers'

/**
 * Incident and Maintenance Templates
 *
 * A template fills in the form of a new incident or maintenance. These tests go through the
 * admin panel, because the copy happens in the form. The admin compiles on first load in
 * dev mode, hence the long timeouts.
 */
const API = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000'
const ADMIN_TIMEOUT = 180_000

// A user that only exists in the throwaway test database
const editor = { email: 'templates-e2e@example.test', password: 'templates-e2e-only-1' }

async function api(method: string, path: string, body?: unknown) {
  const response = await fetch(`${API}/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  return { status: response.status, json: await response.json() }
}

/** Logs the browser in by cookie. The first user registers, later runs log in. */
async function logIn(page: Page) {
  let result = await api('POST', '/users/first-register', editor)
  if (!result.json.token) result = await api('POST', '/users/login', editor)
  expect(result.json.token, JSON.stringify(result.json)).toBeTruthy()
  await page.context().addCookies([{ name: 'payload-token', value: result.json.token, url: API }])
}

async function applyTemplate(page: Page, collection: string, name: string) {
  await page.goto(`/admin/collections/${collection}/create`, { timeout: ADMIN_TIMEOUT })
  const picker = page.locator('.field-type', { has: page.getByText('Start from a template', { exact: true }) }).first()
  await expect(picker).toBeVisible({ timeout: ADMIN_TIMEOUT })
  await picker.locator('.rs__control').click()
  await page.getByRole('option', { name, exact: true }).click()
  await picker.getByRole('button', { name: 'Apply template' }).click()
  await expect(picker.getByRole('status')).toContainText(name, { timeout: 30_000 })
}

async function save(page: Page, collection: string) {
  await page.locator('#action-save').click()
  await page.waitForURL(new RegExp(`/admin/collections/${collection}/\\d+`), { timeout: 60_000 })
}

test.describe('Templates', () => {
  test.describe.configure({ mode: 'serial', timeout: ADMIN_TIMEOUT * 2 })

  test('an incident template fills in the form and can be used more than once', async ({ page }) => {
    const id = Date.now()
    const group = await createServiceGroup({ name: `Template Group ${id}`, slug: `template-group-${id}` })
    const service = await createService({ name: `Template Service ${id}`, slug: `template-service-${id}`, group: group.id })
    const name = `Outage ${id}`
    const title = `Templated incident ${id}`

    const template = await api('POST', '/incident-templates', {
      name,
      title,
      affectedServices: [service.id],
      updates: [
        { status: 'investigating', message: `Investigating ${id}` },
        { status: 'identified', message: `Identified ${id}` },
      ],
    })
    expect(template.status, JSON.stringify(template.json)).toBe(201)

    await logIn(page)
    const startedAt = Date.now()

    for (const run of [1, 2]) {
      await applyTemplate(page, 'incidents', name)
      await expect(page.locator('input[name="title"]')).toHaveValue(title)
      await expect(page.locator('textarea[name="updates.0.message"]')).toHaveValue(`Investigating ${id}`)
      await expect(page.locator('textarea[name="updates.1.message"]')).toHaveValue(`Identified ${id}`)
      await expect(page.getByText(`Template Service ${id}`).first()).toBeVisible()

      // The form stays editable: the second incident gets its own title
      if (run === 2) await page.locator('input[name="title"]').fill(`${title} again`)
      await save(page, 'incidents')
    }

    // An existing incident is changed through its updates, not through a template
    await expect(page.getByText('Start from a template', { exact: true })).toHaveCount(0)

    const incidents = await api('GET', `/incidents?where[title][like]=${encodeURIComponent(title)}&depth=0&sort=id`)
    expect(incidents.json.docs).toHaveLength(2)
    const [first, second] = incidents.json.docs
    expect(second.title).toBe(`${title} again`)
    for (const incident of [first, second]) {
      expect(incident.status).toBe('identified')
      expect(incident.affectedServices).toEqual([service.id])
      expect(incident.updates.map((update: { status: string }) => update.status)).toEqual(['investigating', 'identified'])
      // Dated when the template was used, not when it was written
      for (const update of incident.updates) expect(Date.parse(update.createdAt)).toBeGreaterThanOrEqual(startedAt - 5_000)
    }
    const rowIds = [...first.updates, ...second.updates].map((update: { id: string }) => update.id)
    expect(new Set(rowIds).size).toBe(4)

    // The template itself is untouched
    const after = await api('GET', `/incident-templates/${template.json.doc.id}?depth=0`)
    expect(after.json.updates).toHaveLength(2)
    expect(after.json.title).toBe(title)
  })

  test('a maintenance template fills in the form without touching status or schedule', async ({ page }) => {
    const id = Date.now()
    const name = `Upgrade ${id}`
    const template = await api('POST', '/maintenance-templates', {
      name,
      title: `Templated maintenance ${id}`,
      duration: '~45 minutes',
      autoCompleteOnSchedule: false,
    })
    expect(template.status, JSON.stringify(template.json)).toBe(201)

    await logIn(page)
    await applyTemplate(page, 'maintenances', name)
    await expect(page.locator('input[name="title"]')).toHaveValue(`Templated maintenance ${id}`)
    await expect(page.locator('input[name="duration"]')).toHaveValue('~45 minutes')
    await expect(page.locator('input[name="autoCompleteOnSchedule"]')).not.toBeChecked()
    await expect(page.locator('input[name="autoStartOnSchedule"]')).toBeChecked()
  })

  test('templates are stored through the API and a template needs a name', async () => {
    const id = Date.now()
    const missingName = await api('POST', '/incident-templates', { title: `No name ${id}` })
    expect(missingName.status).toBe(400)

    // A template may fill in only part of the form
    const partial = await api('POST', '/maintenance-templates', { name: `Partial ${id}`, duration: '~10 minutes' })
    expect(partial.status).toBe(201)
    expect(partial.json.doc.title ?? null).toBeNull()

    const removed = await api('DELETE', `/maintenance-templates/${partial.json.doc.id}`)
    expect(removed.status).toBe(200)
  })
})
