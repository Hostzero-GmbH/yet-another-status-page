import type { Field, FieldAccess } from 'payload'
import { audienceIsEmpty, audienceOptions, emptyAudienceMessage, type Audience } from '@/delivery/recipients'

/**
 * A chosen audience needs someone in it. Updates the system makes on its own (a maintenance
 * starting on schedule) are let through: an audience can become empty when its last group
 * is deleted, and that must not stop the schedule. Sending is refused separately.
 */
export function validateAudience(
  value: unknown,
  { siblingData, req }: { siblingData: unknown; req?: { context?: Record<string, unknown> } },
): string | true {
  if (value && !audienceOptions.some((option) => option.value === value)) return 'Unknown audience'
  if (req?.context?.skipAutoStatusUpdate) return true
  return audienceIsEmpty({ ...(siblingData as Audience), audience: value as Audience['audience'] })
    ? emptyAudienceMessage
    : true
}

const isSelected = (_: unknown, siblingData: unknown) => (siblingData as Audience | undefined)?.audience === 'selected'

/**
 * "Who is notified": all subscribers, or chosen groups and subscribers. The same three
 * fields sit on incidents, maintenances, their templates and notifications, so an audience
 * can be handed from one to the next unchanged.
 *
 * Pass `read` where the document itself is public (incidents, maintenances), so that
 * visitors do not learn who is notified.
 */
export function audienceFields(options: { description: string; read?: FieldAccess }): Field[] {
  const access = options.read ? { read: options.read } : undefined

  return [
    {
      name: 'audience',
      type: 'select',
      defaultValue: 'all',
      options: [...audienceOptions],
      label: 'Notify',
      access,
      admin: { description: options.description, isClearable: false },
      validate: validateAudience,
    },
    {
      name: 'audienceGroups',
      type: 'relationship',
      relationTo: 'subscriber-groups',
      hasMany: true,
      label: 'Groups',
      access,
      admin: {
        description: 'Every active subscriber in these groups is notified',
        condition: isSelected,
      },
    },
    {
      name: 'audienceSubscribers',
      type: 'relationship',
      relationTo: 'subscribers',
      hasMany: true,
      label: 'Individual subscribers',
      access,
      admin: {
        description: 'Notified in addition to the groups. A subscriber who is also in a chosen group gets one message.',
        condition: isSelected,
      },
    },
  ]
}
