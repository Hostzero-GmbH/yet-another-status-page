import { afterEach, describe, expect, it } from 'vitest'
import { authenticatedOrTestWrite, publishedOrAuthenticated } from './access'

const anonymous = { req: { user: null } } as never
const editor = { req: { user: { id: 1 } } } as never

afterEach(() => {
  delete process.env.PAYLOAD_PUBLIC_ALLOW_WRITES
})

describe('access rules', () => {
  it('limit visitors to published documents', () => {
    expect(publishedOrAuthenticated(anonymous)).toEqual({ _status: { equals: 'published' } })
    expect(publishedOrAuthenticated(editor)).toBe(true)
  })

  it('allow writes only to logged-in users', () => {
    expect(authenticatedOrTestWrite(anonymous)).toBe(false)
    expect(authenticatedOrTestWrite(editor)).toBe(true)
  })

  it('open up in test mode only', () => {
    process.env.PAYLOAD_PUBLIC_ALLOW_WRITES = 'true'
    expect(publishedOrAuthenticated(anonymous)).toBe(true)
    expect(authenticatedOrTestWrite(anonymous)).toBe(true)
    process.env.PAYLOAD_PUBLIC_ALLOW_WRITES = 'false'
    expect(authenticatedOrTestWrite(anonymous)).toBe(false)
  })
})
