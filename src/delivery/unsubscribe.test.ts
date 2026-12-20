import { describe, expect, it } from 'vitest'
import { generateEmailHtml } from './email'
import { canUnsubscribe, oneClickUnsubscribeUrlFor, unsubscribeHeaders, unsubscribeUrlFor } from './unsubscribe'

const site = 'https://status.example.com'

describe('canUnsubscribe', () => {
  it('allows it when nothing is set, as before the switches existed', () => {
    expect(canUnsubscribe({}, {})).toBe(true)
    expect(canUnsubscribe({ allowUnsubscribe: null }, null)).toBe(true)
    expect(canUnsubscribe({ allowUnsubscribe: true }, { unsubscribeLinks: true })).toBe(true)
  })

  it('can be turned off for one subscriber', () => {
    expect(canUnsubscribe({ allowUnsubscribe: false }, { unsubscribeLinks: true })).toBe(false)
  })

  it('can be turned off for everyone, whatever the subscriber says', () => {
    expect(canUnsubscribe({ allowUnsubscribe: true }, { unsubscribeLinks: false })).toBe(false)
  })
})

describe('unsubscribeUrlFor', () => {
  it('builds the personal link', () => {
    expect(unsubscribeUrlFor({ unsubscribeToken: 'abc' }, {}, site)).toBe(`${site}/unsubscribe/abc`)
  })

  it('gives no link when unsubscribing is off', () => {
    expect(unsubscribeUrlFor({ unsubscribeToken: 'abc', allowUnsubscribe: false }, {}, site)).toBeUndefined()
    expect(unsubscribeUrlFor({ unsubscribeToken: 'abc' }, { unsubscribeLinks: false }, site)).toBeUndefined()
  })

  it('gives no link without a token, instead of one that leads nowhere', () => {
    expect(unsubscribeUrlFor({}, {}, site)).toBeUndefined()
  })
})

describe('one-click unsubscribe', () => {
  it('points the header at the address that takes a POST, not at the confirmation page', () => {
    const url = oneClickUnsubscribeUrlFor({ unsubscribeToken: 'abc' }, {}, site)
    expect(url).toBe(`${site}/api/unsubscribe/abc`)
    expect(unsubscribeHeaders(url)).toEqual({
      'List-Unsubscribe': `<${site}/api/unsubscribe/abc>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    })
  })

  it('sends no headers when unsubscribing is off', () => {
    expect(oneClickUnsubscribeUrlFor({ unsubscribeToken: 'abc', allowUnsubscribe: false }, {}, site)).toBeUndefined()
    expect(oneClickUnsubscribeUrlFor({ unsubscribeToken: 'abc' }, { unsubscribeLinks: false }, site)).toBeUndefined()
    expect(unsubscribeHeaders(undefined)).toEqual({})
  })
})

describe('email body', () => {
  const base = { siteName: 'Status', title: 'Update', body: 'Text', siteUrl: site }

  it('contains the link only when there is one', () => {
    expect(generateEmailHtml({ ...base, unsubscribeUrl: `${site}/unsubscribe/abc` })).toContain('/unsubscribe/abc')
    expect(generateEmailHtml(base).toLowerCase()).not.toContain('unsubscribe')
  })
})
