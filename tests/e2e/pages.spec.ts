import { test, expect } from '@playwright/test'
import { createService, createServiceGroup } from '../utils/payload-helpers'

/**
 * Composable Pages Tests
 *
 * Pages are lists of blocks. These tests build custom pages through the API and check that
 * the public site follows the stored layout. They leave the built-in pages alone, because
 * other specs run against them in parallel.
 */
const API = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000'

type Block = { blockType: string } & Record<string, unknown>

async function api(method: string, path: string, body?: unknown) {
  const response = await fetch(`${API}/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  return { status: response.status, json: await response.json() }
}

async function createPage(slug: string, layout: Block[], status: 'published' | 'draft' = 'published') {
  const result = await api('POST', '/pages', { title: `Page ${slug}`, type: 'page', slug, layout, _status: status })
  expect(result.status, JSON.stringify(result.json)).toBe(201)
  return result.json.doc as { id: number }
}

const text = (value: string) => ({
  blockType: 'richText',
  content: {
    root: {
      type: 'root', format: '', indent: 0, version: 1, direction: 'ltr',
      children: [{
        type: 'paragraph', format: '', indent: 0, version: 1, direction: 'ltr', textFormat: 0,
        children: [{ type: 'text', text: value, format: 0, detail: 0, mode: 'normal', style: '', version: 1 }],
      }],
    },
  },
})

test.describe('Built-in pages', () => {
  test('exist with the default layout after startup', async () => {
    const expected: Record<string, string[]> = {
      home: ['statusBanner', 'services', 'legend', 'maintenances', 'incidentHistory'],
      incident: ['backLink', 'incidentSummary', 'incidentUpdates'],
      maintenance: ['backLink', 'maintenanceSummary', 'maintenanceUpdates'],
      history: ['backLink', 'historyWeek'],
    }

    for (const [slug, blocks] of Object.entries(expected)) {
      const { json } = await api('GET', `/pages?where[slug][equals]=${slug}&depth=0`)
      expect(json.docs, `page "${slug}"`).toHaveLength(1)
      expect(json.docs[0]._status).toBe('published')
      expect(json.docs[0].layout.map((block: Block) => block.blockType)).toEqual(blocks)
    }
  })

  test('are not reachable under their slug', async ({ page }) => {
    await page.goto('/incident')
    await expect(page.getByText('Page Not Found', { exact: true })).toBeVisible()
  })
})

test.describe('Custom pages', () => {
  test('render their blocks in the stored order and follow a reorder', async ({ page }) => {
    const id = Date.now()
    const slug = `compose-${id}`
    const first = `First paragraph ${id}`
    const second = `Second paragraph ${id}`
    const doc = await createPage(slug, [text(first), { blockType: 'legend' }, text(second)])

    await page.goto(`/${slug}`)
    await expect(page).toHaveTitle(new RegExp(`Page ${slug}`))
    const main = page.locator('main')
    await expect(main.getByText(first)).toBeVisible()
    await expect(main.getByText('Operational', { exact: true })).toBeVisible()
    let content = await main.last().innerText()
    expect(content.indexOf(first)).toBeLessThan(content.indexOf(second))

    // Swap the two paragraphs and drop the legend
    const update = await api('PATCH', `/pages/${doc.id}`, { layout: [text(second), text(first)], _status: 'published' })
    expect(update.status).toBe(200)

    // Right after a reload the old and the new <main> can both be in the document for a
    // moment, so read the settled one and retry until the new order is there
    await page.reload()
    await expect(async () => {
      content = await main.last().innerText()
      expect(content).toContain(second)
      expect(content.indexOf(second)).toBeLessThan(content.indexOf(first))
    }).toPass({ timeout: 15_000 })
    await expect(main.getByText('Operational', { exact: true })).toHaveCount(0)
  })

  test('can show a subset of service groups', async ({ page }) => {
    const id = Date.now()
    const shown = await createServiceGroup({ name: `Shown Group ${id}`, slug: `shown-${id}` })
    const hidden = await createServiceGroup({ name: `Hidden Group ${id}`, slug: `hidden-${id}` })
    await createService({ name: `Shown Service ${id}`, slug: `shown-svc-${id}`, group: shown.id })
    await createService({ name: `Hidden Service ${id}`, slug: `hidden-svc-${id}`, group: hidden.id })

    const slug = `groups-${id}`
    await createPage(slug, [{ blockType: 'statusBanner' }, { blockType: 'services', groups: [shown.id], expand: 'all' }])

    await page.goto(`/${slug}`)
    await expect(page.getByText(`Shown Group ${id}`)).toBeVisible()
    await expect(page.getByText(`Shown Service ${id}`)).toBeVisible()
    await expect(page.getByText(`Hidden Group ${id}`)).toHaveCount(0)
  })

  test('status banner text and visibility are set per status on the block', async ({ page }) => {
    const id = Date.now()
    const statuses = ['operational', 'degraded', 'partial', 'major', 'maintenance']
    const banner = (show: boolean, text: string) => ({
      blockType: 'statusBanner',
      ...Object.fromEntries(statuses.map((status) => [status, { show, text }])),
    })

    // Other specs change service statuses in parallel, so every status gets the same setting
    const shownSlug = `banner-shown-${id}`
    await createPage(shownSlug, [banner(true, `Custom banner ${id}`), text(`Below the banner ${id}`)])
    await page.goto(`/${shownSlug}`)
    await expect(page.getByText(`Custom banner ${id}`)).toBeVisible()

    const hiddenSlug = `banner-hidden-${id}`
    await createPage(hiddenSlug, [banner(false, `Hidden banner ${id}`), text(`Below the banner ${id}`)])
    await page.goto(`/${hiddenSlug}`)
    await expect(page.getByText(`Below the banner ${id}`)).toBeVisible()
    await expect(page.getByText(`Hidden banner ${id}`)).toHaveCount(0)
    await expect(page.locator('main .rounded-lg.px-6.py-4')).toHaveCount(0)
  })

  test('stay hidden while they are a draft', async ({ page }) => {
    const slug = `draft-${Date.now()}`
    await createPage(slug, [text('Not public yet')], 'draft')

    await page.goto(`/${slug}`)
    await expect(page.getByText('Page Not Found', { exact: true })).toBeVisible()
    await expect(page.getByText('Not public yet')).toHaveCount(0)
  })

  test('cannot take a reserved address or a block that needs an incident', async () => {
    const reserved = await api('POST', '/pages', { title: 'Admin', type: 'page', slug: 'admin', _status: 'published' })
    expect(reserved.status).toBe(400)

    const wrongBlock = await api('POST', '/pages', {
      title: 'Wrong block',
      type: 'page',
      slug: `wrong-block-${Date.now()}`,
      layout: [{ blockType: 'incidentSummary' }],
      _status: 'published',
    })
    expect(wrongBlock.status).toBe(400)
  })
})

test.describe('Theme', () => {
  test('applies the accent color and custom CSS from the settings', async ({ page }) => {
    const marker = `--e2e-marker-${Date.now()}`
    const update = await api('POST', '/globals/settings', {
      accentColor: '#2563eb',
      customCss: `:root { ${marker}: 1; }`,
    })
    expect(update.status).toBe(200)

    try {
      await page.goto('/')
      const css = await page.locator('style#site-theme').innerHTML()
      expect(css).toContain(':root{--primary:221 83% 53%')
      expect(css).toContain(marker)

      const invalid = await api('POST', '/globals/settings', { accentColor: 'blue' })
      expect(invalid.status).toBe(400)
      const empty = await api('POST', '/globals/settings', { accentColor: '' })
      expect(empty.status).toBe(400)
    } finally {
      await api('POST', '/globals/settings', { accentColor: '#2b303b', customCss: null })
    }
  })

  test('status labels from the settings are used on every page', async ({ page }) => {
    const id = Date.now()
    const incident = await api('POST', '/incidents', {
      title: `Label Incident ${id}`,
      updates: [{ status: 'monitoring', message: `Label message ${id}` }],
    })
    expect(incident.status).toBe(201)

    // Only labels no other spec asserts, because the settings are shared
    const update = await api('POST', '/globals/settings', {
      statusLabels: { incident: { monitoring: `Watching ${id}`, ongoing: `Open ${id}` } },
    })
    expect(update.status).toBe(200)
    expect(update.json.result.statusLabels.incident.resolved).toBe('Resolved')
    expect(update.json.result.statusLabels.service.operational).toBe('Operational')

    try {
      await page.goto(`/i/${incident.json.doc.shortId}`)
      await expect(page.getByText(`Open ${id}`)).toBeVisible()
      await expect(page.getByText(`Watching ${id}`)).toBeVisible()

      const feed = await (await fetch(`${API}/feed.atom`)).text()
      expect(feed).toContain(`[Watching ${id}] Label Incident ${id}`)
    } finally {
      await api('POST', '/globals/settings', { statusLabels: { incident: { monitoring: 'Monitoring', ongoing: 'Ongoing' } } })
    }
  })

  test('search indexing can be switched off', async ({ page }) => {
    const robots = async () => (await fetch(`${API}/robots.txt`)).text()
    expect(await robots()).toContain('Allow: /')
    await page.goto('/')
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0)

    const update = await api('POST', '/globals/settings', { searchIndexing: false })
    expect(update.status).toBe(200)
    try {
      expect(await robots()).toMatch(/Disallow: \/\s*$/)
      await page.goto('/')
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
      expect((await fetch(`${API}/feed.atom`)).headers.get('x-robots-tag')).toBe('noindex, nofollow')
      expect((await fetch(`${API}/maintenances.ics`)).headers.get('x-robots-tag')).toBe('noindex, nofollow')
    } finally {
      await api('POST', '/globals/settings', { searchIndexing: true })
    }
    expect((await fetch(`${API}/feed.atom`)).headers.get('x-robots-tag')).toBeNull()
  })
})
