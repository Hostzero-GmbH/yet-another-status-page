/**
 * Theme
 *
 * Turns the theme settings into the CSS that the public layout injects. Colors in
 * globals.css are HSL triplets in CSS variables, so an accent color is converted to one.
 */

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i

export function isHexColor(value: string): boolean {
  return HEX.test(value.trim())
}

function hexToRgb(hex: string): [number, number, number] {
  let h = hex.trim().slice(1)
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number]
}

/** "#2563eb" → "221 83% 53%", the format the CSS variables use. */
export function hexToHslTriplet(hex: string): string {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  let h = 0
  let s = 0
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1))
    if (max === r) h = ((g - b) / d) % 6
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h = Math.round(h * 60)
    if (h < 0) h += 360
  }
  return `${h} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`
}

/** Black or white, whichever is readable on the given color (WCAG relative luminance). */
export function readableForeground(hex: string): string {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return luminance > 0.4 ? '220 20% 10%' : '0 0% 100%'
}

/**
 * The accent colors of the built-in theme, as seeded into the settings. They equal --primary
 * in globals.css, and while a setting still has this value no override is emitted.
 */
export const themeDefaults = { accentColor: '#2b303b', accentColorDark: '#eeeff1' } as const

function accentRule(selector: string, color: string | null | undefined, fallback: string): string | null {
  if (!color || !isHexColor(color) || color.trim().toLowerCase() === fallback) return null
  const accent = hexToHslTriplet(color)
  return `${selector}{--primary:${accent};--primary-foreground:${readableForeground(color)};--ring:${accent};}`
}

export function buildThemeCss(theme: {
  accentColor?: string | null
  accentColorDark?: string | null
  customCss?: string | null
}): string {
  const parts: string[] = []

  const light = accentRule(':root', theme.accentColor, themeDefaults.accentColor)
  const dark = accentRule('.dark', theme.accentColorDark, themeDefaults.accentColorDark)
  if (light) parts.push(light)
  if (dark) parts.push(dark)

  if (theme.customCss?.trim()) {
    // The CSS ends up inside a <style> element, which only a closing tag can leave.
    parts.push(theme.customCss.replace(/<\/(style)/gi, '<\\/$1'))
  }

  return parts.join('\n')
}
