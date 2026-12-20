import { MaintenanceCard } from '@/components/status/MaintenanceCard'
import type { BlockProps } from '../types'
import { blockLimits, clamp } from '../configs'
import { loadVisibleMaintenances } from './load'

export async function MaintenancesBlock({ block, ctx }: BlockProps<'maintenances'>) {
  const maintenances = await loadVisibleMaintenances(ctx.settings, ctx.dt, clamp(block.limit, blockLimits.maintenances))
  if (maintenances.length === 0) return null

  return (
    <section className="mb-10 animate-fade-in">
      {block.heading && <h2 className="mb-4 text-xl font-bold text-foreground">{block.heading}</h2>}
      <div className="space-y-4">
        {maintenances.map((maintenance) => (
          <MaintenanceCard key={maintenance.id} maintenance={maintenance} />
        ))}
      </div>
    </section>
  )
}
