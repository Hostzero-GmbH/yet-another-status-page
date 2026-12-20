import { describe, expect, it } from 'vitest'
import { indexingAllowed, robotsHeaders } from './robots'

describe('search indexing', () => {
  it('sends no robots header unless indexing is switched off', () => {
    expect(indexingAllowed({})).toBe(true)
    expect(indexingAllowed({ searchIndexing: null })).toBe(true)
    expect(indexingAllowed({ searchIndexing: false })).toBe(false)
    expect(robotsHeaders({})).toEqual({})
    expect(robotsHeaders({ searchIndexing: true })).toEqual({})
    expect(robotsHeaders({ searchIndexing: false })).toEqual({ 'X-Robots-Tag': 'noindex, nofollow' })
  })
})
