import { ViewTransition } from 'react'
import { inter } from '@/lib/fonts'
import { LabelsProvider } from '@/components/status/LabelsProvider'
import { resolveLabels } from '@/core/labels'
import { isDemoMode } from '@/lib/demo'
import { getSettings } from '@/lib/payload'
import { indexingAllowed } from '@/lib/robots'
import { buildThemeCss } from '@/lib/theme'
import { getMediaUrl } from '@/lib/utils'
import { ThemeProvider } from '@/components/theme-provider'
import type { Media } from '@/payload-types'
import type { Metadata } from 'next'
import './globals.css'

export const dynamic = 'force-dynamic'

function getMediaMimeType(media: number | Media | null | undefined): string | undefined {
  if (!media) return undefined
  if (typeof media === 'number') return undefined
  return media.mimeType || undefined
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings()

  const faviconUrl = getMediaUrl(settings.favicon) || '/default-favicon.png'
  const faviconMimeType = getMediaMimeType(settings.favicon)

  const icons: Metadata['icons'] = {}
  
  if (faviconUrl === '/default-favicon.png') {
    icons.icon = { url: faviconUrl, type: 'image/png' }
  } else if (faviconMimeType?.includes('svg') || faviconUrl.endsWith('.svg')) {
    icons.icon = { url: faviconUrl, type: 'image/svg+xml' }
  } else if (faviconMimeType?.includes('ico') || faviconUrl.endsWith('.ico')) {
    icons.icon = { url: faviconUrl, type: 'image/x-icon' }
  } else {
    icons.icon = faviconUrl
  }

  return {
    title: {
      default: settings.metaTitle || `${settings.siteName} Status`,
      template: `%s | ${settings.siteName}`,
    },
    description: settings.metaDescription || `Real-time status and incident updates for ${settings.siteName} services`,
    icons,
    robots: indexingAllowed(settings) ? undefined : { index: false, follow: false },
    alternates: {
      types: {
        'application/atom+xml': '/feed.atom',
        'text/calendar': '/maintenances.ics',
      },
    },
  }
}

export default async function FrontendLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const settings = await getSettings()
  // Anyone can log in to a demo, so visitor-facing CSS from the settings is not applied there
  const themeCss = buildThemeCss(isDemoMode() ? { ...settings, customCss: null } : settings)

  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body>
        {themeCss && <style id="site-theme" dangerouslySetInnerHTML={{ __html: themeCss }} />}
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <LabelsProvider labels={resolveLabels(settings)}>
            <ViewTransition>{children}</ViewTransition>
          </LabelsProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
