import type { Field } from 'payload'

/** Fields that a maintenance and a maintenance template have in common. */
export const maintenanceTitleField: Field = {
  name: 'title',
  type: 'text',
  required: true,
  label: 'Maintenance Title',
  admin: {
    description: 'A brief description of the maintenance (e.g., "Database Migration")',
  },
}

export const maintenanceDescriptionField: Field = {
  name: 'description',
  type: 'richText',
  label: 'Description',
  admin: {
    description: 'Detailed description of the maintenance work',
  },
  // Uses global editor config with FixedToolbarFeature
}

export const maintenanceAffectedServicesField: Field = {
  name: 'affectedServices',
  type: 'relationship',
  relationTo: 'services',
  hasMany: true,
  label: 'Affected Services',
  admin: {
    description: 'Services that will be affected by this maintenance',
  },
}

export const maintenanceDurationField: Field = {
  name: 'duration',
  type: 'text',
  label: 'Duration',
  admin: {
    description: 'Human-readable duration (e.g., "~2 hours")',
  },
}

export const maintenanceScheduleFlagsRow: Field = {
  type: 'row',
  fields: [
    {
      name: 'autoStartOnSchedule',
      type: 'checkbox',
      defaultValue: true,
      label: 'Auto-start on schedule',
      admin: {
        description: 'Automatically set to "In Progress" when start time is reached',
        width: '50%',
      },
    },
    {
      name: 'autoCompleteOnSchedule',
      type: 'checkbox',
      defaultValue: true,
      label: 'Auto-complete on schedule',
      admin: {
        description: 'Automatically set to "Completed" when end time is reached',
        width: '50%',
      },
    },
  ],
}
