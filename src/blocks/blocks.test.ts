import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/payload', () => ({ getCachedPayload: vi.fn(), getSettings: vi.fn() }))

import { DEFAULT_DATETIME_CONFIG } from '@/lib/datetime'
import { allowedBlocks, bannerDefaults, blockConfigs, pageTypes } from './configs'
import { defaultPages, reservedSlugs, systemPageTypes } from './defaults'
import { weekBounds } from './HistoryWeek/load'
import { recentDays } from './IncidentHistory/load'
import { buildGroupViews, isExpanded } from './Services/load'
import { groupIncidentsByDay } from './shared'
import { resolveBanner } from './StatusBanner/load'

const dt = DEFAULT_DATETIME_CONFIG

describe('block registry', () => {
  const slugs = blockConfigs.map((block) => block.slug)

  it('has unique block slugs', () => {
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('only allows blocks that exist, on every page type', () => {
    for (const type of pageTypes) {
      for (const slug of allowedBlocks(type)) expect(slugs).toContain(slug)
    }
  })

  it('offers every block on at least one page type', () => {
    const offered = new Set(pageTypes.flatMap((type) => allowedBlocks(type)))
    for (const slug of slugs) expect(offered).toContain(slug)
  })

  it('keeps context blocks off pages that have no context', () => {
    expect(allowedBlocks('home')).not.toContain('incidentSummary')
    expect(allowedBlocks('page')).not.toContain('historyWeek')
    expect(allowedBlocks('incident')).toContain('incidentSummary')
  })
})

describe('default pages', () => {
  it('exist for every built-in page type and use only allowed blocks', () => {
    expect(systemPageTypes.sort()).toEqual(pageTypes.filter((type) => type !== 'page').sort())
    for (const type of systemPageTypes) {
      const allowed = allowedBlocks(type)
      expect(defaultPages[type].layout.length).toBeGreaterThan(0)
      for (const block of defaultPages[type].layout) expect(allowed).toContain(block.blockType)
    }
  })

  it('reserves the addresses of built-in pages and routes', () => {
    for (const slug of ['home', 'incident', 'history', 'i', 'm', 'admin', 'api']) {
      expect(reservedSlugs).toContain(slug)
    }
  })
})

describe('services block', () => {
  const groups = [
    { id: 1, name: 'Core' },
    { id: 2, name: 'Edge' },
    { id: 3, name: 'Empty' },
  ] as never
  const services = [
    { id: 1, name: 'API', group: 1, status: 'operational' },
    { id: 2, name: 'CDN', group: { id: 2 }, status: 'degraded' },
    { id: 3, name: 'DB', group: 1, status: 'operational' },
  ] as never

  it('groups services and drops empty groups', () => {
    const views = buildGroupViews(groups, services)
    expect(views.map((group) => group.name)).toEqual(['Core', 'Edge'])
    expect(views[0].services.map((service) => service.name)).toEqual(['API', 'DB'])
  })

  it('can be limited to selected groups', () => {
    expect(buildGroupViews(groups, services, [2]).map((group) => group.name)).toEqual(['Edge'])
    expect(buildGroupViews(groups, services, [{ id: 1 }]).map((group) => group.name)).toEqual(['Core'])
    expect(buildGroupViews(groups, services, [])).toHaveLength(2)
  })

  it('expands groups according to the block setting', () => {
    const [core, edge] = buildGroupViews(groups, services)
    expect(isExpanded(core, 'auto')).toBe(false)
    expect(isExpanded(edge, 'auto')).toBe(true)
    expect(isExpanded(core, 'all')).toBe(true)
    expect(isExpanded(edge, 'none')).toBe(false)
  })
})

describe('incident timelines', () => {
  const now = new Date('2026-06-10T12:00:00Z')

  it('lists the most recent days first', () => {
    const days = recentDays(3, dt, now)
    expect(days.map((day) => day.toISOString().slice(0, 10))).toEqual(['2026-06-10', '2026-06-09', '2026-06-08'])
  })

  it('sorts incidents into days, keeps empty days and drops incidents outside the range', () => {
    const incident = (id: number, createdAt: string) =>
      ({ id, title: `Incident ${id}`, shortId: `s${id}`, createdAt, updates: [{ status: 'resolved', message: 'Done', createdAt }] }) as never
    const days = groupIncidentsByDay(
      [incident(1, '2026-06-10T08:00:00Z'), incident(2, '2026-06-08T08:00:00Z'), incident(3, '2026-05-01T08:00:00Z')],
      recentDays(3, dt, now),
      dt,
    )
    expect(days.map((day) => day.incidents.length)).toEqual([1, 0, 1])
    expect(days[0].dateSlug).toBe('2026-06-10')
    expect(days[0].incidents[0]).toMatchObject({ shortId: 's1', status: 'resolved' })
  })

  it('works out week boundaries and neighbours', () => {
    // 2026-06-10 is a Wednesday; weeks start on Monday by default
    const past = weekBounds('2026-05-27', dt, now)!
    expect(past.isCurrentWeek).toBe(false)
    expect(past.prevWeekSlug).toBe('2026-05-18')
    expect(past.nextWeekSlug).toBe('2026-06-01')

    const lastWeek = weekBounds('2026-06-03', dt, now)!
    expect(lastWeek.nextWeekSlug).toBeNull()

    const current = weekBounds('2026-06-10', dt, now)!
    expect(current.isCurrentWeek).toBe(true)
    expect(current.previousWeekSlug).toBe('2026-06-01')

    expect(weekBounds('not-a-date', dt, now)).toBeNull()
  })
})

describe('status banner block', () => {
  it('uses the default sentence when the block has no settings (fallback layout)', () => {
    expect(resolveBanner({}, 'operational')).toEqual({ show: true, text: bannerDefaults.operational.text })
  })

  it('uses the text configured for the current status', () => {
    const block = { major: { show: true, text: 'We are down' }, operational: { show: true, text: 'All good' } }
    expect(resolveBanner(block, 'major').text).toBe('We are down')
    expect(resolveBanner(block, 'operational').text).toBe('All good')
    expect(resolveBanner({ major: { show: true, text: '  ' } }, 'major').text).toBe(bannerDefaults.major.text)
  })

  it('can be hidden per status, e.g. shown only for outages', () => {
    const block = { operational: { show: false }, degraded: { show: false }, major: { show: true } }
    expect(resolveBanner(block, 'operational').show).toBe(false)
    expect(resolveBanner(block, 'degraded').show).toBe(false)
    expect(resolveBanner(block, 'major').show).toBe(true)
    expect(resolveBanner(block, 'partial').show).toBe(true)
  })

  it('lets the global status message replace the text but not un-hide the banner', () => {
    expect(resolveBanner({ major: { text: 'We are down' } }, 'major', 'Override')).toEqual({ show: true, text: 'Override' })
    expect(resolveBanner({ major: { show: false } }, 'major', 'Override').show).toBe(false)
  })
})

describe('block previews', () => {
  it('exist for every block', () => {
    for (const block of blockConfigs) {
      const thumbnail = block.admin?.images?.thumbnail
      const url = typeof thumbnail === 'string' ? thumbnail : thumbnail?.url
      expect(url, block.slug).toBe(`/block-previews/${block.slug}.svg`)
      expect(existsSync(join(process.cwd(), 'public', url!)), block.slug).toBe(true)
    }
  })
})
