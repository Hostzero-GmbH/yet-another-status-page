import { describe, expect, it, vi } from 'vitest'

vi.mock('@/blocks/seed', () => ({ ensureDefaultPages: vi.fn() }))

import { fieldDefaults } from './seed-demo-data'

describe('fieldDefaults', () => {
  it('resets fields to their default or null, and walks into groups', () => {
    expect(
      fieldDefaults([
        { name: 'siteName', type: 'text', defaultValue: 'Status' },
        { name: 'customCss', type: 'code' },
        {
          name: 'statusLabels',
          type: 'group',
          flattenedFields: [
            { name: 'service', type: 'group', flattenedFields: [{ name: 'major', type: 'text', defaultValue: 'Major Outage' }] },
          ],
        },
      ]),
    ).toEqual({ siteName: 'Status', customCss: null, statusLabels: { service: { major: 'Major Outage' } } })
  })
})
