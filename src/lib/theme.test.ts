import { describe, expect, it } from 'vitest'
import { buildThemeCss, hexToHslTriplet, isHexColor, readableForeground, themeDefaults } from './theme'

describe('theme', () => {
  it('validates hex colors', () => {
    expect(isHexColor('#2563eb')).toBe(true)
    expect(isHexColor('#abc')).toBe(true)
    expect(isHexColor('2563eb')).toBe(false)
    expect(isHexColor('red; } body { display: none')).toBe(false)
  })

  it('converts hex to the HSL triplet the CSS variables use', () => {
    expect(hexToHslTriplet('#ffffff')).toBe('0 0% 100%')
    expect(hexToHslTriplet('#000')).toBe('0 0% 0%')
    expect(hexToHslTriplet('#2563eb')).toBe('221 83% 53%')
  })

  it('picks a readable text color', () => {
    expect(readableForeground('#2563eb')).toBe('0 0% 100%')
    expect(readableForeground('#fde047')).toBe('220 20% 10%')
  })

  it('builds no CSS without theme settings', () => {
    expect(buildThemeCss({})).toBe('')
    expect(buildThemeCss({ accentColor: 'not-a-color', customCss: '  ' })).toBe('')
  })

  it('sets the accent variables', () => {
    expect(buildThemeCss({ accentColor: '#2563eb' })).toContain(':root{--primary:221 83% 53%')
    expect(buildThemeCss({ accentColorDark: '#60a5fa' })).toMatch(/^\.dark\{--primary:213 94% 68%/)
  })

  it('emits nothing for the seeded default colors, which equal the stylesheet', () => {
    expect(buildThemeCss(themeDefaults)).toBe('')
    expect(buildThemeCss({ accentColor: '#2B303B', accentColorDark: ' #eeeff1 ' })).toBe('')
  })

  it('cannot close the style element from custom CSS', () => {
    const css = buildThemeCss({ customCss: 'a{color:red}</style><script>alert(1)</script>' })
    expect(css).not.toContain('</style')
    expect(css).toContain('a{color:red}')
  })
})
