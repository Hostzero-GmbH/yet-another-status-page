import { beforeEach, describe, expect, it, vi } from 'vitest'

const find = vi.fn()
const auth = vi.fn()
const create = vi.fn()
const logger = { info: vi.fn(), warn: vi.fn() }

vi.mock('next/headers', () => ({ headers: async () => new Headers() }))
vi.mock('@/lib/payload', () => ({ getCachedPayload: async () => ({ find, auth }) }))

import { blockLimits, clamp } from './configs'
import { defaultPages, systemPageTypes } from './defaults'
import { getPage, isPreview } from './page'
import { ensureDefaultPages } from './seed'

beforeEach(() => {
  vi.clearAllMocks()
  find.mockResolvedValue({ docs: [], totalDocs: 0 })
})

describe('getPage', () => {
  it('asks for published pages only when not previewing', async () => {
    await getPage('sla')
    const query = find.mock.calls[0][0]
    expect(query.draft).toBe(false)
    expect(JSON.stringify(query.where)).toContain('"_status":{"equals":"published"}')
  })

  it('asks for the draft when previewing', async () => {
    await getPage('sla', true)
    const query = find.mock.calls[0][0]
    expect(query.draft).toBe(true)
    expect(JSON.stringify(query.where)).not.toContain('_status')
  })

  it('falls back to the default layout for a missing built-in page', async () => {
    const page = await getPage('home')
    expect(page?.type).toBe('home')
    expect(page?.layout).toEqual(defaultPages.home.layout)
  })

  it('returns nothing for a missing custom page', async () => {
    expect(await getPage('sla')).toBeNull()
  })

  it('caps the number of blocks, which a draft can exceed', async () => {
    const layout = Array.from({ length: 80 }, (_, i) => ({ blockType: 'legend', id: String(i) }))
    find.mockResolvedValue({ docs: [{ title: 'Big', type: 'page', layout }], totalDocs: 1 })
    expect((await getPage('big', true))?.layout).toHaveLength(blockLimits.blocksPerPage)
  })
})

describe('isPreview', () => {
  it('is off without the query parameter, and does not even check the session', async () => {
    expect(await isPreview(Promise.resolve({}))).toBe(false)
    expect(auth).not.toHaveBeenCalled()
  })

  it('needs a logged-in user', async () => {
    auth.mockResolvedValue({ user: null })
    expect(await isPreview(Promise.resolve({ preview: 'true' }))).toBe(false)
    auth.mockResolvedValue({ user: { id: 1 } })
    expect(await isPreview(Promise.resolve({ preview: 'true' }))).toBe(true)
  })
})

describe('ensureDefaultPages', () => {
  const payload = { find, create, logger } as never

  it('creates every built-in page that is missing, published', async () => {
    await ensureDefaultPages(payload)
    expect(create.mock.calls.map(([args]) => args.data.slug)).toEqual([...systemPageTypes])
    expect(create.mock.calls.every(([args]) => args.data._status === 'published')).toBe(true)
  })

  it('leaves existing pages alone, drafts included', async () => {
    find.mockResolvedValue({ docs: [{}], totalDocs: 1 })
    await ensureDefaultPages(payload)
    expect(find.mock.calls.every(([args]) => args.draft === true)).toBe(true)
    expect(create).not.toHaveBeenCalled()
  })

  it('keeps going when one page cannot be created', async () => {
    create.mockRejectedValueOnce(new Error('duplicate'))
    await ensureDefaultPages(payload)
    expect(create).toHaveBeenCalledTimes(systemPageTypes.length)
    expect(logger.warn).toHaveBeenCalledTimes(1)
  })
})

describe('clamp', () => {
  it('keeps block options inside their bounds whatever a draft contains', () => {
    const days = blockLimits.incidentDays
    expect(clamp(7, days)).toBe(7)
    expect(clamp(1e9, days)).toBe(days.max)
    expect(clamp(0, days)).toBe(days.min)
    expect(clamp(-5, days)).toBe(days.min)
    expect(clamp(null, days)).toBe(days.fallback)
    expect(clamp('12', days)).toBe(days.fallback)
    expect(clamp(Number.NaN, days)).toBe(days.fallback)
  })
})
