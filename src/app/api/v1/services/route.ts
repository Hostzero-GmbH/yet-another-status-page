import { findServicesAndGroups } from '@/delivery/api/v1/queries'
import { serializeService } from '@/delivery/api/v1/serializers'
import { handle, json } from '@/delivery/api/v1/respond'

export const dynamic = 'force-dynamic'
export { OPTIONS } from '@/delivery/api/v1/respond'

export const GET = handle(async (request) => {
  const { services } = await findServicesAndGroups()
  return json(request, { data: services.map(serializeService) })
})
