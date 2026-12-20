import type { CollectionConfig } from 'payload'
import { authenticatedOrTestWrite } from '@/lib/access'

/**
 * A named set of subscribers that a notification can be sent to, for example "Developers".
 * Membership is set on the subscriber. Like subscribers, groups are not public.
 */
export const SubscriberGroups: CollectionConfig = {
  slug: 'subscriber-groups',
  labels: { singular: 'Subscriber Group', plural: 'Subscriber Groups' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'description', 'updatedAt'],
    group: 'Notifications',
    description:
      'Groups let you send a notification to some subscribers instead of all of them. Put subscribers into groups on the subscriber, then choose the groups under "Notify" on an incident, a maintenance or a notification.',
  },
  access: {
    read: authenticatedOrTestWrite,
    create: authenticatedOrTestWrite,
    update: authenticatedOrTestWrite,
    delete: authenticatedOrTestWrite,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      unique: true,
      label: 'Group Name',
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Description',
      admin: { description: 'Shown to editors only' },
    },
    {
      name: 'members',
      type: 'join',
      collection: 'subscribers',
      on: 'groups',
      label: 'Members',
      admin: { defaultColumns: ['email', 'phone', 'type', 'active'], allowCreate: false },
    },
  ],
}
