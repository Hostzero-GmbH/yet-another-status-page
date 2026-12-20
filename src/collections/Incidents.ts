import type { CollectionConfig } from 'payload'
import { incidentStatusOptions } from '@/core/incidents'
import { resolveLabels } from '@/core/labels'
import { createIncidentNotificationDraft, type IncidentNotificationDraft } from '@/delivery/notificationDrafts'
import { generateShortId } from '@/lib/shortId'
import { standardAccess } from '@/lib/access'
import { localizedDateAdmin } from '@/lib/localizedDateAdmin'

export const Incidents: CollectionConfig = {
  slug: 'incidents',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'status', 'shortId', 'createdAt'],
    group: 'Status',
  },
  access: standardAccess,
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Incident Title',
      admin: {
        description: 'A brief description of the incident (e.g., "API Gateway Latency Issues")',
      },
    },
    {
      name: 'shortId',
      type: 'text',
      unique: true,
      index: true,
      label: 'Short ID',
      admin: {
        position: 'sidebar',
        description: 'Auto-generated short ID for permalinks',
        readOnly: true,
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'investigating',
      options: [...incidentStatusOptions],
      index: true,
      label: 'Current Status',
      admin: {
        position: 'sidebar',
        description: 'Automatically synced from the latest update',
        readOnly: true,
      },
    },
    {
      name: 'resolvedAt',
      type: 'date',
      label: 'Resolved At',
      index: true,
      admin: localizedDateAdmin({
        position: 'sidebar',
        description: 'When the incident was resolved',
        readOnly: true,
      }),
    },
    {
      name: 'affectedServices',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      label: 'Affected Services',
      admin: {
        description: 'Services affected by this incident',
      },
    },
    {
      name: 'updates',
      type: 'array',
      required: true,
      minRows: 1,
      label: 'Updates',
      admin: {
        description: 'Timeline of updates for this incident. At least one update is required.',
      },
      fields: [
        {
          name: 'status',
          type: 'select',
          required: true,
          options: [...incidentStatusOptions],
          admin: {
            description: 'Status at the time of this update',
          },
        },
        {
          name: 'message',
          type: 'textarea',
          required: true,
          admin: {
            description: 'Update message',
          },
        },
        {
          name: 'createdAt',
          type: 'date',
          required: true,
          defaultValue: () => new Date().toISOString(),
          admin: localizedDateAdmin({
            description: 'When this update was posted',
          }),
        },
      ],
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, operation }) => {
        data = data || {}
        
        // Always generate a new shortId on create (including duplicates)
        if (operation === 'create') {
          data.shortId = generateShortId(8)
        }
        
        // Sync status and resolvedAt from the latest update
        const updates = data.updates as Array<{ status?: string; createdAt?: string }> | undefined
        if (updates && updates.length > 0) {
          const latestUpdate = updates[updates.length - 1]
          data.status = latestUpdate.status || 'investigating'
          
          // Set resolvedAt if status is resolved
          if (latestUpdate.status === 'resolved') {
            data.resolvedAt = latestUpdate.createdAt || new Date().toISOString()
          } else {
            data.resolvedAt = null
          }
        }
        
        return data
      },
    ],
    afterChange: [
      async ({ doc, operation, previousDoc, req }) => {
        // Skip if triggered by our own update to prevent loops
        if (req.context?.skipNotificationCreation) {
          return doc
        }

        const statusLabels: Record<string, string> = resolveLabels(
          await req.payload.findGlobal({ slug: 'settings' }),
        ).incident
        const title = doc.title || 'Incident'
        const shortId = doc.shortId || ''
        const currentUpdates = doc.updates || []
        const previousUpdates = previousDoc?.updates || []

        // On create, use the first update for the initial notification
        if (operation === 'create' && currentUpdates.length > 0) {
          const firstUpdate = currentUpdates[0]
          const statusLabel = statusLabels[firstUpdate.status] || firstUpdate.status || statusLabels.investigating
          
          const notificationData: IncidentNotificationDraft = {
            docId: doc.id,
            title,
            shortId,
            statusLabel,
            isInitial: true,
            updateIndex: 0,
            message: firstUpdate.message,
          }
          
          // Defer execution to after transaction commits
          setImmediate(() => {
            createIncidentNotificationDraft(notificationData).catch(console.error)
          })
          return doc
        }

        // Auto-create notifications for new updates (after the first one)
        for (let index = 0; index < currentUpdates.length; index++) {
          const update = currentUpdates[index]
          const isNewUpdate = index >= previousUpdates.length

          if (isNewUpdate && update.message) {
            const updateStatusLabel = statusLabels[update.status] || update.status || 'Update'
            const notificationData: IncidentNotificationDraft = {
              docId: doc.id,
              title,
              shortId,
              statusLabel: updateStatusLabel,
              isInitial: false,
              updateIndex: index,
              message: update.message,
            }
            
            // Defer execution to after transaction commits
            setImmediate(() => {
              createIncidentNotificationDraft(notificationData).catch(console.error)
            })
          }
        }

        return doc
      },
    ],
  },
}
