import { getCachedPayload, getSettings } from '@/lib/payload'
import { incidentEntry, maintenanceEntry, renderAtom } from '@/delivery/feeds/atom'
import { resolveLabels } from '@/core/labels'
import { robotsHeaders } from '@/lib/robots'
import { handle, text } from '@/delivery/api/v1/respond'

export const dynamic = 'force-dynamic'

export const GET = handle(async (request) => {
  const payload = await getCachedPayload()
  const [settings, incidents, maintenances] = await Promise.all([
    getSettings(),
    payload.find({ collection: 'incidents', sort: '-updatedAt', limit: 30, depth: 0 }),
    payload.find({ collection: 'maintenances', sort: '-updatedAt', limit: 30, depth: 0 }),
  ])

  const labels = resolveLabels(settings)
  const entries = [
    ...incidents.docs.map((doc) => incidentEntry(doc, labels)),
    ...maintenances.docs.map((doc) => maintenanceEntry(doc, labels)),
  ]
    .sort((a, b) => b.updated.localeCompare(a.updated))
    .slice(0, 50)

  return text(request, renderAtom(settings.siteName, '/feed.atom', entries), 'application/atom+xml; charset=utf-8', undefined, robotsHeaders(settings))
})
