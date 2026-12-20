import { resolveLabels } from '@/core/labels'
import { getIncidentResolvedAt, getIncidentStatus } from '@/core/incidents'
import { formatDate } from '@/lib/datetime'
import { cn } from '@/lib/utils'
import { serviceNames } from '../shared'
import type { BlockProps } from '../types'

export function IncidentSummaryBlock({ ctx }: BlockProps<'incidentSummary'>) {
  const { incident, dt } = ctx
  if (!incident) return null

  const isResolved = getIncidentStatus(incident.updates) === 'resolved'
  const resolvedAt = getIncidentResolvedAt(incident.updates)
  const labels = resolveLabels(ctx.settings).incident
  const affectedServices = serviceNames(incident.affectedServices)

  return (
    <div className="mb-8 rounded-lg border border-border bg-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{incident.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Reported on {formatDate(new Date(incident.createdAt), dt)}
            {resolvedAt && ` · Resolved on ${formatDate(new Date(resolvedAt), dt)}`}
          </p>
        </div>
        <span
          className={cn(
            'rounded-full px-3 py-1 text-xs font-medium',
            isResolved
              ? 'bg-status-operational/10 text-status-operational'
              : 'bg-status-degraded/10 text-status-degraded',
          )}
        >
          {isResolved ? labels.resolved : labels.ongoing}
        </span>
      </div>

      {affectedServices.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          <span className="text-sm text-muted-foreground">Affected:</span>
          {affectedServices.map((service) => (
            <span key={service} className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
              {service}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
