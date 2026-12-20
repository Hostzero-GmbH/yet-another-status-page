import { MaintenanceUpdatesTimeline } from '@/components/status/MaintenanceUpdatesTimeline'
import { formatDateTime } from '@/lib/datetime'
import type { BlockProps } from '../types'

export function MaintenanceUpdatesBlock({ block, ctx }: BlockProps<'maintenanceUpdates'>) {
  const { maintenance, dt } = ctx
  if (!maintenance) return null

  const updates = (maintenance.updates || [])
    .map((update, index) => ({
      id: `${maintenance.id}-update-${index}`,
      status: update.status,
      message: update.message || '',
      dateTime: formatDateTime(new Date(update.createdAt), dt),
    }))
    .reverse()

  return <MaintenanceUpdatesTimeline updates={updates} heading={block.heading || undefined} />
}
