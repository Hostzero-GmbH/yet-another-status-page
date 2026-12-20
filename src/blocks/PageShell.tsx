import { Footer } from '@/components/status/Footer'
import { Header } from '@/components/status/Header'
import { LivePreviewListener } from '@/components/status/LivePreviewListener'
import { LoginButton } from '@/components/status/LoginButton'
import { Subscribe } from '@/components/status/SubscribeDialog'
import { getMediaUrl, getServerUrl } from '@/lib/utils'
import type { ResolvedPage } from './page'
import { RenderBlocks } from './RenderBlocks'
import type { PageContext } from './types'

/** Header, the page's blocks, footer. The header and footer come from the site settings. */
export function PageShell({ page, ctx, preview }: { page: ResolvedPage; ctx: PageContext; preview: boolean }) {
  const { settings } = ctx
  const showActions = page.type === 'home' || page.type === 'page'

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {preview && <LivePreviewListener serverURL={getServerUrl()} />}
      <Header
        siteName={settings.siteName}
        logoLightUrl={getMediaUrl(settings.logoLight)}
        logoDarkUrl={getMediaUrl(settings.logoDark)}
        subtitle={page.title}
      >
        {showActions && (
          <>
            <LoginButton />
            <Subscribe />
          </>
        )}
      </Header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">
        <RenderBlocks blocks={page.layout} ctx={ctx} />
      </main>

      <Footer footerText={settings.footerText} timezone={settings.timezone} />
    </div>
  )
}
