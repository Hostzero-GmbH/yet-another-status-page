import type { CollectionConfig, Field } from 'payload'
import { authenticatedOrTest } from '@/lib/access'
import { audienceFields } from './fields/audience'
import {
  incidentAffectedServicesField,
  incidentImpactField,
  incidentTitleField,
  incidentUpdateMessageField,
  incidentUpdateStatusField,
} from './fields/incident'
import {
  maintenanceAffectedServicesField,
  maintenanceDescriptionField,
  maintenanceDurationField,
  maintenanceScheduleFlagsRow,
  maintenanceTitleField,
} from './fields/maintenance'

/** In a template every field is optional: it may fill in only part of the form. */
const optional = (field: Field): Field => ({ ...field, required: false }) as Field

/**
 * Templates are an editor's tool and never shown to visitors, so reading them needs a
 * login as well.
 */
function templateCollection(args: {
  slug: string
  singular: string
  plural: string
  appliesTo: string
  fields: Field[]
}): CollectionConfig {
  return {
    slug: args.slug,
    labels: { singular: args.singular, plural: args.plural },
    admin: {
      useAsTitle: 'name',
      defaultColumns: ['name', 'title', 'updatedAt'],
      group: 'Status',
      description: `Reusable values for a new ${args.appliesTo}. Pick one under "Start from a template" when you create ${args.appliesTo === 'incident' ? 'an' : 'a'} ${args.appliesTo}. It fills in the form, which you can still change before saving.`,
    },
    access: {
      read: authenticatedOrTest,
      create: authenticatedOrTest,
      update: authenticatedOrTest,
      delete: authenticatedOrTest,
    },
    fields: [
      {
        name: 'name',
        type: 'text',
        required: true,
        label: 'Template Name',
        admin: { description: 'Shown in the template list, not to visitors.' },
      },
      ...args.fields,
    ],
  }
}

export const IncidentTemplates = templateCollection({
  slug: 'incident-templates',
  singular: 'Incident Template',
  plural: 'Incident Templates',
  appliesTo: 'incident',
  fields: [
    optional(incidentTitleField),
    incidentAffectedServicesField,
    incidentImpactField,
    ...audienceFields({ description: 'Applying the template sets this audience on the new incident. Leave it on all subscribers to keep whatever the form has.' }),
    {
      name: 'updates',
      type: 'array',
      label: 'Updates',
      admin: {
        description: 'Updates to start the incident with. Their time is set when the template is used.',
      },
      fields: [incidentUpdateStatusField, incidentUpdateMessageField],
    },
  ],
})

export const MaintenanceTemplates = templateCollection({
  slug: 'maintenance-templates',
  singular: 'Maintenance Template',
  plural: 'Maintenance Templates',
  appliesTo: 'maintenance',
  fields: [
    optional(maintenanceTitleField),
    maintenanceDescriptionField,
    maintenanceAffectedServicesField,
    ...audienceFields({ description: 'Applying the template sets this audience on the new maintenance. Leave it on all subscribers to keep whatever the form has.' }),
    maintenanceDurationField,
    maintenanceScheduleFlagsRow,
  ],
})
