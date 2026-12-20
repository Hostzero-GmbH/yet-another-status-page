import { AlertTriangle, CheckCircle2, Clock, Wrench } from 'lucide-react'
import { RichText } from '@/components/RichText'
import { labelFor, resolveLabels } from '@/core/labels'
import { maintenanceDurationText } from '@/core/maintenances'
import { formatDateTime } from '@/lib/datetime'
import { cn } from '@/lib/utils'
import { serviceNames } from '../shared'
import type { BlockProps } from '../types'

const statusConfig: Record<string, { className: string; icon: typeof Wrench }> = {
  upcoming: { className: 'bg-status-maintenance/10 text-status-maintenance', icon: Clock },
  in_progress: { className: 'bg-status-degraded/10 text-status-degraded', icon: Wrench },
  completed: { className: 'bg-status-operational/10 text-status-operational', icon: CheckCircle2 },
  cancelled: { className: 'bg-muted text-muted-foreground', icon: AlertTriangle },
}

export function MaintenanceSummaryBlock({ ctx }: BlockProps<'maintenanceSummary'>) {
  const { maintenance, dt } = ctx
  if (!maintenance) return null

  const status = statusConfig[maintenance.status] || statusConfig.upcoming
  const labels = resolveLabels(ctx.settings).maintenance
  const StatusIcon = status.icon
  const duration = maintenanceDurationText(maintenance)
  const affectedServices = serviceNames(maintenance.affectedServices)

  return (
    <div className="mb-8 rounded-lg border border-border bg-card p-6">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-status-maintenance/10">
          <Wrench className="h-6 w-6 text-status-maintenance" />
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-foreground">{maintenance.title}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {formatDateTime(new Date(maintenance.scheduledStartAt), dt)}
                </span>
                {duration && <span>Duration: {duration}</span>}
              </div>
            </div>
            <span className={cn('rounded-full px-3 py-1 text-xs font-medium flex items-center gap-1.5', status.className)}>
              <StatusIcon className="h-3 w-3" />
              {labelFor(labels, maintenance.status, labels.upcoming)}
            </span>
          </div>

          {maintenance.description && typeof maintenance.description === 'object' && (
            <div className="mt-4 text-sm text-muted-foreground [&_strong]:font-semibold [&_strong]:text-foreground [&_em]:italic [&_u]:underline [&_s]:line-through [&_a]:text-primary [&_a]:underline [&_a]:hover:text-primary/80">
              <RichText content={maintenance.description} />
            </div>
          )}

          {affectedServices.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              <span className="text-sm text-muted-foreground">Affected services:</span>
              {affectedServices.map((service) => (
                <span key={service} className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                  {service}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
