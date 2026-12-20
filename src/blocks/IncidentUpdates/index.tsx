import { IncidentUpdatesTimeline } from '@/components/status/IncidentUpdatesTimeline'
import { formatDate, formatTime } from '@/lib/datetime'
import type { IncidentStatus } from '@/core/incidents'
import type { BlockProps } from '../types'

export function IncidentUpdatesBlock({ block, ctx }: BlockProps<'incidentUpdates'>) {
  const { incident, dt } = ctx
  if (!incident) return null

  const updates = (incident.updates || [])
    .map((update, index) => ({
      id: `${incident.id}-update-${index}`,
      status: update.status as IncidentStatus,
      message: update.message || '',
      timestamp: formatTime(new Date(update.createdAt), dt),
      date: formatDate(new Date(update.createdAt), dt),
    }))
    .reverse()

  return (
    <section className="mb-10 animate-fade-in">
      {block.heading && <h2 className="mb-6 text-xl font-bold text-foreground">{block.heading}</h2>}
      <IncidentUpdatesTimeline updates={updates} />
    </section>
  )
}
