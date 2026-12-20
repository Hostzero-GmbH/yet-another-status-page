import { describe, expect, it, vi } from 'vitest'

// The plugin's ESM build uses extensionless imports that only a bundler resolves.
vi.mock('payload-oauth2', () => ({ OAuth2Plugin: vi.fn() }))

import { mapOIDCUserInfo } from './oidc'

describe('mapOIDCUserInfo', () => {
  it('lowercases the email so it matches the stored user', () => {
    expect(mapOIDCUserInfo({ email: 'Doe@Company.com', name: 'Jane Doe', sub: 'abc' })).toEqual({
      email: 'doe@company.com',
      name: 'Jane Doe',
      sub: 'abc',
    })
  })

  it('falls back to preferred_username and lowercases it too', () => {
    expect(mapOIDCUserInfo({ preferred_username: ' Doe@Company.com ' })).toMatchObject({
      email: 'doe@company.com',
      name: ' Doe@Company.com ',
    })
  })

  it('returns no email when the provider sends none', () => {
    expect(mapOIDCUserInfo({ sub: 'abc' }).email).toBeUndefined()
  })
})
