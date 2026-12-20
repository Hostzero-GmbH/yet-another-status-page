import { StatusBanner } from '@/components/status/StatusBanner'
import { computeOverallStatus } from '@/core/status'
import { loadServices } from '../Services/load'
import type { BlockProps } from '../types'
import { resolveBanner } from './load'

export async function StatusBannerBlock({ block, ctx }: BlockProps<'statusBanner'>) {
  const status = computeOverallStatus(await loadServices(), ctx.settings)
  const banner = resolveBanner(block, status, ctx.settings.customStatusMessage)
  if (!banner.show) return null

  return (
    <section className="mb-8 animate-fade-in">
      <StatusBanner status={status} message={banner.text} />
    </section>
  )
}
