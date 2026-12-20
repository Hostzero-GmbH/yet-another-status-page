import { CheckCircle2, AlertTriangle, Search, AlertCircle, Wrench, Clock } from "lucide-react"

/**
 * Shared icons and colors for incident and maintenance updates
 * The names come from Site Settings → Status Labels (src/core/labels.ts)
 */

export const incidentStatusConfig = {
  investigating: {
    icon: Search,
    color: "text-status-major",
    bgColor: "bg-status-major",
  },
  identified: {
    icon: AlertTriangle,
    color: "text-status-degraded",
    bgColor: "bg-status-degraded",
  },
  monitoring: {
    icon: AlertCircle,
    color: "text-status-maintenance",
    bgColor: "bg-status-maintenance",
  },
  resolved: {
    icon: CheckCircle2,
    color: "text-status-operational",
    bgColor: "bg-status-operational",
  },
} as const

export type IncidentUpdateStatus = keyof typeof incidentStatusConfig

export const maintenanceStatusConfig = {
  upcoming: {
    icon: Clock,
    color: "text-status-maintenance",
    bgColor: "bg-status-maintenance",
  },
  in_progress: {
    icon: Wrench,
    color: "text-status-degraded",
    bgColor: "bg-status-maintenance",
  },
  completed: {
    icon: CheckCircle2,
    color: "text-status-operational",
    bgColor: "bg-status-operational",
  },
  cancelled: {
    icon: AlertTriangle,
    color: "text-muted-foreground",
    bgColor: "bg-muted",
  },
} as const

export type MaintenanceUpdateStatus = keyof typeof maintenanceStatusConfig
