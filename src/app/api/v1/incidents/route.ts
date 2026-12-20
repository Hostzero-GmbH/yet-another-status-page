import { findIncidents } from '@/delivery/api/v1/queries'
import { incidentListQuerySchema } from '@/delivery/api/v1/schemas'
import { serializeIncident } from '@/delivery/api/v1/serializers'
import { handle, paginated, parseQuery } from '@/delivery/api/v1/respond'

export const dynamic = 'force-dynamic'
export { OPTIONS } from '@/delivery/api/v1/respond'

export const GET = handle(async (request) => {
  const query = parseQuery(request, incidentListQuerySchema)
  const result = await findIncidents(query)
  return paginated(request, result, result.docs.map(serializeIncident))
})
