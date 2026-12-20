/**
 * The names of statuses. This is the only place they are written down: the admin options,
 * the defaults of Site Settings → Status Labels, and the fallbacks all come from here.
 * Editors rename them in the settings; `resolveLabels` gives the names to use.
 */
export const labelDefaults = {
  service: {
    operational: 'Operational',
    degraded: 'Degraded Performance',
    partial: 'Partial Outage',
    major: 'Major Outage',
    maintenance: 'Maintenance',
  },
  incident: {
    investigating: 'Investigating',
    identified: 'Identified',
    monitoring: 'Monitoring',
    resolved: 'Resolved',
    ongoing: 'Ongoing',
  },
  maintenance: {
    upcoming: 'Scheduled',
    in_progress: 'In Progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
  },
} as const

export type LabelGroup = keyof typeof labelDefaults
export type StatusLabels = { [G in LabelGroup]: Record<keyof (typeof labelDefaults)[G], string> }

/** What each group of labels names, for the settings screen. */
export const labelGroupTitles: Record<LabelGroup, string> = {
  service: 'Service status',
  incident: 'Incident state',
  maintenance: 'Maintenance state',
}

type StoredLabels = { [G in LabelGroup]?: Partial<Record<string, string | null>> | null }

/** The configured labels, with the default for every one that is missing or empty. */
export function resolveLabels(settings?: { statusLabels?: StoredLabels | null } | null): StatusLabels {
  const stored = settings?.statusLabels
  const result = {} as Record<LabelGroup, Record<string, string>>
  for (const group of Object.keys(labelDefaults) as LabelGroup[]) {
    result[group] = {}
    for (const [key, fallback] of Object.entries(labelDefaults[group])) {
      result[group][key] = stored?.[group]?.[key]?.trim() || fallback
    }
  }
  return result as StatusLabels
}

/** Label for a value that may not be a known status (old data, API input). */
export function labelFor(labels: Record<string, string>, value: string | null | undefined, fallback = ''): string {
  return (value && labels[value]) || value || fallback
}
