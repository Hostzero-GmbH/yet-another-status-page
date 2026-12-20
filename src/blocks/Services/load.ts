import { cache } from 'react'
import type { Service, ServiceGroup } from '@/payload-types'
import { getCachedPayload } from '@/lib/payload'
import type { ServiceStatus } from '@/core/status'

export const loadServices = cache(async (): Promise<Service[]> => {
  const payload = await getCachedPayload()
  const result = await payload.find({ collection: 'services', depth: 0, sort: '_order', pagination: false })
  return result.docs
})

export const loadServiceGroups = cache(async (): Promise<ServiceGroup[]> => {
  const payload = await getCachedPayload()
  const result = await payload.find({ collection: 'service-groups', depth: 0, sort: '_order', pagination: false })
  return result.docs
})

export interface GroupView {
  name: string
  services: Array<{ name: string; status: ServiceStatus; description?: string }>
}

type Ref = number | { id: number }
const refId = (ref: Ref): number => (typeof ref === 'object' ? ref.id : ref)

/** Groups in their configured order with their services; empty groups are left out. */
export function buildGroupViews(
  groups: ServiceGroup[],
  services: Service[],
  onlyGroups?: Ref[] | null,
): GroupView[] {
  const wanted = onlyGroups && onlyGroups.length > 0 ? new Set(onlyGroups.map(refId)) : null
  return groups
    .filter((group) => !wanted || wanted.has(group.id))
    .map((group) => ({
      name: group.name,
      services: services
        .filter((service) => refId(service.group as Ref) === group.id)
        .map((service) => ({
          name: service.name,
          status: (service.status || 'operational') as ServiceStatus,
          description: service.description || undefined,
        })),
    }))
    .filter((group) => group.services.length > 0)
}

export function isExpanded(group: GroupView, expand: 'auto' | 'all' | 'none'): boolean {
  if (expand === 'all') return true
  if (expand === 'none') return false
  return group.services.some((service) => service.status !== 'operational')
}
