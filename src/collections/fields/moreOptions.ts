import type { Field } from 'payload'

/**
 * Optional settings of an incident or maintenance, folded away so the form opens with the
 * few fields every one of them needs. The header says which options are in use, so nothing
 * that is set stays out of sight. Layout only: the fields inside keep their paths.
 */
export function moreOptions(fields: Field[]): Field {
  return {
    type: 'collapsible',
    label: 'More options',
    admin: {
      initCollapsed: true,
      components: { Label: '@/components/admin/MoreOptionsLabel#MoreOptionsLabel' },
    },
    fields,
  }
}
