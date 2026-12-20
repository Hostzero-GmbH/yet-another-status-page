import type { CollectionConfig } from 'payload'
import { resolveLabels } from '@/core/labels'
import { maintenanceStatusOptions, resolveScheduledStatus, type MaintenanceStatus } from '@/core/maintenances'
import { createMaintenanceNotificationDraft, type MaintenanceNotificationDraft } from '@/delivery/notificationDrafts'
import { generateShortId } from '@/lib/shortId'
import { moreOptions } from './fields/moreOptions'
import { applyTemplateField } from './fields/applyTemplate'
import { audienceFields } from './fields/audience'
import { authenticatedOrTestField } from '@/lib/access'
import { resolveAudience } from '@/delivery/recipients'
import {
  maintenanceAffectedServicesField,
  maintenanceDescriptionField,
  maintenanceDurationField,
  maintenanceScheduleFlagsRow,
  maintenanceTitleField,
} from './fields/maintenance'
import { standardAccess } from '@/lib/access'
import { formatNotificationDateTime, resolveDateTimeConfig } from '@/lib/datetime'
import { localizedDateAdmin } from '@/lib/localizedDateAdmin'

const pendingScheduleWrites = new Set<number | string>()

/**
 * Persists a schedule transition detected while reading. The write is deferred onto a
 * separate Payload instance because the reading request may still hold an open transaction
 * that has not committed the row yet (e.g. the read that Payload performs during `create`).
 */
function persistScheduledStatus(id: number | string, status: MaintenanceStatus) {
  if (pendingScheduleWrites.has(id)) return
  pendingScheduleWrites.add(id)

  setImmediate(async () => {
    try {
      const { getPayload } = await import('payload')
      const config = (await import('@payload-config')).default
      const payload = await getPayload({ config })
      await payload.update({
        collection: 'maintenances',
        id,
        data: { status },
        context: { skipAutoStatusUpdate: true },
      })
    } catch (error) {
      console.error('[Maintenances] Failed to persist scheduled status:', error)
    } finally {
      pendingScheduleWrites.delete(id)
    }
  })
}

function formatScheduleTime(
  date: string | null | undefined,
  settings: { timezone?: string | null; locale?: string | null; weekStartsOn?: string | null } | null,
): string | null {
  if (!date) return null
  return formatNotificationDateTime(new Date(date), resolveDateTimeConfig(settings))
}

export const Maintenances: CollectionConfig = {
  slug: 'maintenances',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'shortId', 'status', 'scheduledStartAt', 'updatedAt'],
    group: 'Status',
  },
  access: standardAccess,
  fields: [
    applyTemplateField,
    maintenanceTitleField,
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
      name: 'cancelledAt',
      type: 'date',
      label: 'Cancelled At',
      index: true,
      admin: localizedDateAdmin({
        position: 'sidebar',
        description: 'When the maintenance was cancelled',
        readOnly: true,
      }),
    },
    {
      name: 'completedAt',
      type: 'date',
      label: 'Completed At',
      index: true,
      admin: localizedDateAdmin({
        position: 'sidebar',
        description: 'When the maintenance was completed',
        readOnly: true,
      }),
    },
    maintenanceDescriptionField,
    maintenanceAffectedServicesField,
    {
      name: 'scheduledStartAt',
      type: 'date',
      required: true,
      label: 'Scheduled Start',
      admin: localizedDateAdmin({
        description: 'When the maintenance is scheduled to start',
      }),
    },
    {
      name: 'scheduledEndAt',
      type: 'date',
      label: 'Scheduled End',
      admin: localizedDateAdmin({
        description: 'When the maintenance is expected to end',
      }),
    },
    maintenanceDurationField,
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'upcoming',
      options: [...maintenanceStatusOptions],
      index: true,
      admin: {
        description:
          'Derived from the latest entry in Updates, or auto-transitioned by schedule. Post an update to change status.',
        readOnly: true,
      },
    },
    {
      name: 'updates',
      type: 'array',
      label: 'Updates',
      admin: {
        description: 'Optional timeline of updates for this maintenance',
      },
      fields: [
        {
          name: 'status',
          type: 'select',
          required: true,
          options: [...maintenanceStatusOptions],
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
    moreOptions([
      ...audienceFields({ description: 'Who gets the notifications for this maintenance. Each notification draft starts with this audience and can still be changed there.', read: authenticatedOrTestField }),
      maintenanceScheduleFlagsRow,
    ]),
  ],
  hooks: {
    beforeChange: [
      ({ data, operation, originalDoc, req }) => {
        data = data || {}

        if (operation === 'create') {
          data.shortId = generateShortId(8)
        }

        // Sync top-level status from the latest update, except when the schedule
        // auto-transition is writing status directly without a corresponding update.
        if (!req?.context?.skipAutoStatusUpdate) {
          const updates = data.updates as Array<{ status?: string }> | undefined
          if (updates && updates.length > 0) {
            const latest = updates[updates.length - 1]
            if (latest?.status) data.status = latest.status
          }
        }

        // Apply the schedule transition on write too, so a maintenance saved with an
        // already-elapsed start or end time is stored with the correct status right away.
        const scheduledStatus = resolveScheduledStatus({ ...originalDoc, ...data })
        if (scheduledStatus) {
          data.status = scheduledStatus
        }

        if (data.status === 'cancelled' && !data.cancelledAt) {
          data.cancelledAt = new Date().toISOString()
        } else if (data.status !== 'cancelled') {
          data.cancelledAt = null
        }

        if (data.status === 'completed' && !data.completedAt) {
          data.completedAt = new Date().toISOString()
        } else if (data.status !== 'completed') {
          data.completedAt = null
        }

        return data
      },
    ],
    afterRead: [
      ({ doc }) => {
        if (!doc?.id) return doc

        // Catches schedules that elapsed since the last write. The reader always sees the
        // transitioned status; persisting it happens out of band.
        const newStatus = resolveScheduledStatus(doc)
        if (!newStatus) return doc

        persistScheduledStatus(doc.id, newStatus)
        return { ...doc, status: newStatus }
      },
    ],
    afterChange: [
      async ({ doc, operation, previousDoc, req }) => {
        // Skip if triggered by auto-status update or our own update
        if (req.context?.skipAutoStatusUpdate || req.context?.skipNotificationCreation) {
          return doc
        }

        const title = doc.title || 'Maintenance'
        const shortId = doc.shortId || ''
        const settings = await req.payload.findGlobal({ slug: 'settings' })
        const statusLabels: Record<string, string> = resolveLabels(settings).maintenance
        const statusLabel = statusLabels[doc.status] || doc.status || 'Update'
        const startTimeStr = formatScheduleTime(doc.scheduledStartAt, settings)
        const endTimeStr = formatScheduleTime(doc.scheduledEndAt, settings)

        // Auto-create notification on new maintenance creation
        // Use setImmediate to defer until after the current transaction commits
        if (operation === 'create') {
          const notificationData: MaintenanceNotificationDraft = {
            docId: doc.id,
            title,
            shortId,
            statusLabel,
            isUpdate: false,
            updateIndex: -1,
            startTimeStr,
            endTimeStr,
            duration: doc.duration,
            audience: resolveAudience(doc),
          }
          
          // Defer execution to after transaction commits
          setImmediate(() => {
            createMaintenanceNotificationDraft(notificationData).catch(console.error)
          })
          return doc
        }

        // Auto-create notifications for new updates
        const currentUpdates = doc.updates || []
        const previousUpdates = previousDoc?.updates || []

        for (let index = 0; index < currentUpdates.length; index++) {
          const update = currentUpdates[index]
          const isNewUpdate = index >= previousUpdates.length

          if (isNewUpdate && update.message) {
            const updateStatusLabel = statusLabels[update.status] || update.status || 'Update'
            const notificationData: MaintenanceNotificationDraft = {
              docId: doc.id,
              title,
              shortId,
              statusLabel: updateStatusLabel,
              isUpdate: true,
              updateIndex: index,
              startTimeStr,
              endTimeStr,
              duration: doc.duration,
              message: update.message,
              audience: resolveAudience(doc),
            }
            
            // Defer execution to after transaction commits
            setImmediate(() => {
              createMaintenanceNotificationDraft(notificationData).catch(console.error)
            })
          }
        }

        return doc
      },
    ],
  },
}
