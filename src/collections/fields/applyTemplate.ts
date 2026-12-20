import type { Field } from 'payload'

/** The "start from a template" control at the top of the incident and maintenance forms. */
export const applyTemplateField: Field = {
  name: 'applyTemplate',
  type: 'ui',
  admin: {
    components: { Field: '@/components/admin/ApplyTemplateField#ApplyTemplateField' },
  },
}
