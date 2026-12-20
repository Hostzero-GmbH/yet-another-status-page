import { ServiceGroup } from '@/components/status/ServiceGroup'
import type { BlockProps } from '../types'
import { buildGroupViews, isExpanded, loadServiceGroups, loadServices } from './load'

export async function ServicesBlock({ block }: BlockProps<'services'>) {
  const [groups, services] = await Promise.all([loadServiceGroups(), loadServices()])
  const views = buildGroupViews(groups, services, block.groups)
  if (views.length === 0) return null

  return (
    <section className="mb-10 space-y-4">
      {views.map((group, index) => (
        <div key={group.name} className="animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
          <ServiceGroup name={group.name} services={group.services} defaultExpanded={isExpanded(group, block.expand)} />
        </div>
      ))}
    </section>
  )
}
