import type { MetadataRoute } from 'next'
import { getSettings } from '@/lib/payload'
import { indexingAllowed } from '@/lib/robots'

// The answer depends on a setting, so it is not cached at build time
export const dynamic = 'force-dynamic'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const allowed = indexingAllowed(await getSettings())
  return {
    rules: allowed ? { userAgent: '*', allow: '/', disallow: ['/admin', '/api'] } : { userAgent: '*', disallow: '/' },
  }
}
