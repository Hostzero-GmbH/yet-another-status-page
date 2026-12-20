import { test, expect } from '@playwright/test'

/**
 * Unsubscribe Tests
 *
 * A subscriber can normally end the subscription through a personal link. For a subscriber
 * with "Can unsubscribe" turned off (a distribution list), the link must not work.
 */
const API = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000'

async function createSubscriber(data: Record<string, unknown>) {
  const uid = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const response = await fetch(`${API}/api/subscribers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'email', email: `unsubscribe-${uid}@example.test`, verified: true, active: true, ...data }),
  })
  expect(response.status).toBe(201)
  return (await response.json()).doc
}

async function isActive(id: number | string) {
  const response = await fetch(`${API}/api/subscribers/${id}?depth=0`)
  return (await response.json()).active
}

test.describe('Unsubscribe', () => {
  test('a subscriber can unsubscribe through the personal link', async ({ page }) => {
    const subscriber = await createSubscriber({})
    expect(subscriber.allowUnsubscribe).toBe(true)

    await page.goto(`/unsubscribe/${subscriber.unsubscribeToken}`)
    await page.getByRole('button', { name: 'Yes, Unsubscribe Me' }).click()
    await expect(page.getByText('Successfully Unsubscribed')).toBeVisible()
    expect(await isActive(subscriber.id)).toBe(false)
  })

  test('the one-click address from the List-Unsubscribe header unsubscribes on a POST', async ({ request }) => {
    const subscriber = await createSubscriber({})
    const oneClick = `/api/unsubscribe/${subscriber.unsubscribeToken}`

    // Opening it does nothing but lead to the confirmation page: mail scanners follow links
    const opened = await request.get(oneClick, { maxRedirects: 0 })
    expect(opened.status()).toBe(303)
    expect(opened.headers().location).toContain(`/unsubscribe/${subscriber.unsubscribeToken}`)
    expect(await isActive(subscriber.id)).toBe(true)

    // What a mail client sends for its own unsubscribe button
    const posted = await request.post(oneClick, { form: { 'List-Unsubscribe': 'One-Click' } })
    expect(posted.status()).toBe(200)
    expect(await isActive(subscriber.id)).toBe(false)

    // Pressing it again is harmless
    expect((await request.post(oneClick, { form: { 'List-Unsubscribe': 'One-Click' } })).status()).toBe(200)

    const unknown = await request.post('/api/unsubscribe/no-such-token', { form: { 'List-Unsubscribe': 'One-Click' } })
    expect(unknown.status()).toBe(404)
  })

  test('a managed subscriber cannot be unsubscribed through the link', async ({ page, request }) => {
    const subscriber = await createSubscriber({ allowUnsubscribe: false })

    await page.goto(`/unsubscribe/${subscriber.unsubscribeToken}`)
    await expect(page.getByText('Managed Subscription')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Yes, Unsubscribe Me' })).toHaveCount(0)

    // The API refuses as well, so the page is not the only thing in the way
    const response = await request.post('/api/unsubscribe', { data: { token: subscriber.unsubscribeToken } })
    expect(response.status()).toBe(403)
    const oneClick = await request.post(`/api/unsubscribe/${subscriber.unsubscribeToken}`, {
      form: { 'List-Unsubscribe': 'One-Click' },
    })
    expect(oneClick.status()).toBe(403)
    expect(await isActive(subscriber.id)).toBe(true)
  })
})
