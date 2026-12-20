import type { PayloadRequest } from 'payload'
import { serviceStatusFromIncidents, servicesToRecompute, type ImpactSource } from '@/core/impact'

/**
 * Applies the impact rule after an incident was saved or deleted: every service for which
 * this incident's contribution changed gets the worst impact of the open incidents that
 * affect it, or operational. Runs inside the request's transaction.
 */
export async function syncServiceStatus(
  req: PayloadRequest,
  before: ImpactSource | null | undefined,
  after: ImpactSource | null | undefined,
): Promise<void> {
  const ids = servicesToRecompute(before, after)
  if (ids.length === 0) return

  const { docs: openIncidents } = await req.payload.find({
    collection: 'incidents',
    where: {
      and: [
        { status: { not_equals: 'resolved' } },
        { impact: { exists: true } },
        { affectedServices: { in: ids } },
      ],
    },
    depth: 0,
    pagination: false,
    req,
  })

  for (const id of ids) {
    await req.payload.update({
      collection: 'services',
      id,
      data: { status: serviceStatusFromIncidents(openIncidents, id) },
      req,
    })
  }
}
