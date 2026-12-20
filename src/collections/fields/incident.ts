import type { Field } from 'payload'
import { incidentImpactOptions } from '@/core/impact'
import { incidentStatusOptions } from '@/core/incidents'

/**
 * Fields that an incident and an incident template have in common, so a template always
 * offers what an incident can take.
 */
export const incidentTitleField: Field = {
  name: 'title',
  type: 'text',
  required: true,
  label: 'Incident Title',
  admin: {
    description: 'A brief description of the incident (e.g., "API Gateway Latency Issues")',
  },
}

export const incidentAffectedServicesField: Field = {
  name: 'affectedServices',
  type: 'relationship',
  relationTo: 'services',
  hasMany: true,
  label: 'Affected Services',
  admin: {
    description: 'Services affected by this incident',
  },
}

export const incidentImpactField: Field = {
  name: 'impact',
  type: 'select',
  options: [...incidentImpactOptions],
  label: 'Impact on affected services',
  admin: {
    isClearable: true,
    placeholder: "Don't change service status",
    description:
      'Sets the status of the affected services while this incident is open. When it is resolved, each service goes back to Operational, unless another open incident still affects it. Leave empty to set service status by hand.',
  },
}

export const incidentUpdateStatusField: Field = {
  name: 'status',
  type: 'select',
  required: true,
  options: [...incidentStatusOptions],
  admin: {
    description: 'Status at the time of this update',
  },
}

export const incidentUpdateMessageField: Field = {
  name: 'message',
  type: 'textarea',
  required: true,
  admin: {
    description: 'Update message',
  },
}
