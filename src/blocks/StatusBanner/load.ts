import type { ServiceStatus } from '@/core/status'
import { bannerDefaults, type BannerStatus } from '../configs'

type BannerSettings = Partial<Record<BannerStatus, { show?: boolean | null; text?: string | null } | null>>

/**
 * Whether the banner appears for the current overall status, and what it says. The global
 * status message from the settings wins over the block's text, but not over hiding it.
 */
export function resolveBanner(
  block: BannerSettings,
  status: ServiceStatus,
  override?: string | null,
): { show: boolean; text: string } {
  const key = status as BannerStatus
  const setting = block[key]
  return {
    show: setting?.show !== false,
    text: override?.trim() || setting?.text?.trim() || bannerDefaults[key].text,
  }
}
