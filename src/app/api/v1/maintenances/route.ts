import { findMaintenances } from '@/delivery/api/v1/queries'
import { maintenanceListQuerySchema } from '@/delivery/api/v1/schemas'
import { serializeMaintenance } from '@/delivery/api/v1/serializers'
import { handle, paginated, parseQuery } from '@/delivery/api/v1/respond'

export const dynamic = 'force-dynamic'
export { OPTIONS } from '@/delivery/api/v1/respond'

export const GET = handle(async (request) => {
  const query = parseQuery(request, maintenanceListQuerySchema)
  const result = await findMaintenances(query)
  return paginated(request, result, result.docs.map(serializeMaintenance))
})
