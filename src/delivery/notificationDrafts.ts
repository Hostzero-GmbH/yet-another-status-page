/**
 * Notification drafts
 *
 * Every new incident, maintenance and timeline update gets a draft notification that an
 * editor reviews and sends. Creation is deferred onto a fresh Payload instance because the
 * hook that triggers it still runs inside the transaction that writes the document.
 */
import { getServerUrl } from '@/lib/utils'
import type { BasePayload } from 'payload'
import type { Notification } from '@/payload-types'
import type { ResolvedAudience } from './recipients'

// Same values; Payload's generated type wants numeric ids
type NotificationAudience = Pick<Notification, 'audience' | 'audienceGroups' | 'audienceSubscribers'>

// Deferred notification creation data
export interface IncidentNotificationDraft {
  docId: number | string
  title: string
  shortId: string
  statusLabel: string
  isInitial: boolean
  updateIndex: number
  /** Who the incident or maintenance notifies; the draft starts with it */
  audience?: ResolvedAudience
  message: string
}

/**
 * A draft is requested from a hook that still runs inside the transaction writing the
 * incident or maintenance. Until that transaction commits, no other connection sees the
 * document and a draft pointing at it cannot be stored. Wait for it instead of hoping the
 * commit wins the race, which it does not always do on a busy server. A document that
 * never appears was rolled back and gets no draft.
 */
async function waitForDocument(
  payload: BasePayload,
  collection: 'incidents' | 'maintenances',
  id: number | string,
): Promise<boolean> {
  for (let attempt = 0; attempt < 40; attempt++) {
    const doc = await payload.findByID({ collection, id, depth: 0, disableErrors: true }).catch(() => null)
    if (doc) return true
    await new Promise((resolve) => setTimeout(resolve, 50 + attempt * 10))
  }
  return false
}

// Helper to interpolate template placeholders
function interpolateTemplate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] || '')
}

// Helper to create notification drafts for incidents (deferred execution)
export async function createIncidentNotificationDraft(data: IncidentNotificationDraft) {
  try {
    // Import payload dynamically to get a fresh instance outside the transaction
    const { getPayload } = await import('payload')
    const config = (await import('@payload-config')).default
    const payload = await getPayload({ config })

    if (!(await waitForDocument(payload, 'incidents', data.docId))) {
      console.error(`[Incidents] No notification draft: incident ${data.docId} was not saved`)
      return
    }

    // Fetch settings
    const settings = await payload.findGlobal({ slug: 'settings' })
    const smsSettings = await payload.findGlobal({ slug: 'sms-settings' })
    const siteName = settings.siteName || 'Status'
    const siteUrl = getServerUrl()
    
    // Get max lengths from SMS settings
    const titleMaxLength = smsSettings.templateTitleMaxLength || 50
    const messageMaxLength = smsSettings.templateMessageMaxLength || 100
    
    // Truncate title and message for SMS
    const truncatedTitle = data.title.length > titleMaxLength
      ? data.title.substring(0, titleMaxLength - 3) + '...'
      : data.title
    
    const truncatedMessage = data.message.length > messageMaxLength 
      ? data.message.substring(0, messageMaxLength - 3) + '...' 
      : data.message
    
    const url = `${siteUrl}/i/${data.shortId}`
    
    const templateVars = {
      siteName,
      title: truncatedTitle,
      status: data.statusLabel,
      message: truncatedMessage,
      url,
    }
    
    let smsBody: string
    let emailBody: string
    
    if (data.isInitial) {
      // Initial incident notification (from first update)
      const template = smsSettings.templateIncidentNew || '[{{siteName}}] 🚨 INCIDENT: {{title}} | {{status}} | {{message}} | {{url}}'
      smsBody = interpolateTemplate(template, templateVars)
      emailBody = `A new incident has been reported.\n\nStatus: ${data.statusLabel}\n\n${data.message}\n\nView full details: ${url}`
    } else {
      // Subsequent update notification
      const template = smsSettings.templateIncidentUpdate || '[{{siteName}}] 📢 {{title}} | {{status}} | {{message}} | {{url}}'
      smsBody = interpolateTemplate(template, templateVars)
      emailBody = `Status: ${data.statusLabel}\n\n${data.message}\n\nView full details: ${url}`
    }
    
    const notification = await payload.create({
      collection: 'notifications',
      data: {
        title: data.isInitial ? `[New Incident] ${data.title}` : `[${data.statusLabel}] ${data.title}`,
        relatedIncident: typeof data.docId === 'string' ? parseInt(data.docId, 10) : data.docId,
        updateIndex: data.updateIndex,
        channel: 'both',
        status: 'draft',
        ...(data.audience as NotificationAudience | undefined),
        subject: `[${data.statusLabel}] ${data.title}`,
        emailBody,
        smsBody,
      },
    })
    return notification
  } catch (error) {
    console.error('[Incidents] Failed to create notification:', error)
  }
}

// Deferred notification creation data
export interface MaintenanceNotificationDraft {
  docId: number | string
  title: string
  shortId: string
  statusLabel: string
  isUpdate: boolean
  updateIndex: number
  /** Who the incident or maintenance notifies; the draft starts with it */
  audience?: ResolvedAudience
  startTimeStr: string | null
  endTimeStr: string | null
  duration: string | undefined
  message?: string
}

// Helper to create notification drafts for maintenances (deferred execution)
export async function createMaintenanceNotificationDraft(data: MaintenanceNotificationDraft) {
  try {
    // Import payload dynamically to get a fresh instance outside the transaction
    const { getPayload } = await import('payload')
    const config = (await import('@payload-config')).default
    const payload = await getPayload({ config })

    if (!(await waitForDocument(payload, 'maintenances', data.docId))) {
      console.error(`[Maintenances] No notification draft: maintenance ${data.docId} was not saved`)
      return
    }

    // Fetch settings
    const settings = await payload.findGlobal({ slug: 'settings' })
    const smsSettings = await payload.findGlobal({ slug: 'sms-settings' })
    const siteName = settings.siteName || 'Status'
    const siteUrl = getServerUrl()
    
    // Get max lengths from SMS settings
    const titleMaxLength = smsSettings.templateTitleMaxLength || 50
    const messageMaxLength = smsSettings.templateMessageMaxLength || 100
    
    // Build schedule string for SMS (no newlines)
    let scheduleStr = ''
    if (data.startTimeStr && data.endTimeStr) {
      scheduleStr = `📅 ${data.startTimeStr} - ${data.endTimeStr}`
    } else if (data.startTimeStr) {
      scheduleStr = `📅 ${data.startTimeStr}`
      if (data.duration) {
        scheduleStr += ` (${data.duration})`
      }
    }
    
    // Truncate title and message for SMS
    const truncatedTitle = data.title.length > titleMaxLength
      ? data.title.substring(0, titleMaxLength - 3) + '...'
      : data.title
    
    const truncatedMessage = data.message 
      ? (data.message.length > messageMaxLength ? data.message.substring(0, messageMaxLength - 3) + '...' : data.message)
      : ''
    
    const url = `${siteUrl}/m/${data.shortId}`
    
    const templateVars = {
      siteName,
      title: truncatedTitle,
      status: data.statusLabel,
      schedule: scheduleStr,
      message: truncatedMessage,
      url,
    }
    
    let smsBody: string
    if (data.isUpdate) {
      const template = smsSettings.templateMaintenanceUpdate || '[{{siteName}}] 🔧 {{title}} | {{status}} | {{schedule}} | {{message}} | {{url}}'
      smsBody = interpolateTemplate(template, templateVars)
    } else {
      const template = smsSettings.templateMaintenanceNew || '[{{siteName}}] 🔧 MAINTENANCE: {{title}} | {{schedule}} | {{url}}'
      smsBody = interpolateTemplate(template, templateVars)
    }
    
    const emailBody = data.isUpdate
      ? `Maintenance Status: ${data.statusLabel}\n\n${data.message || ''}\n\nView full details: ${url}`
      : `A maintenance window has been scheduled.\n\nScheduled Start: ${data.startTimeStr || 'TBD'}\n${data.endTimeStr ? `Scheduled End: ${data.endTimeStr}\n` : ''}${data.duration ? `Expected Duration: ${data.duration}\n` : ''}\nWe will notify you when the maintenance begins and completes.\n\nView full details: ${url}`
    
    const notification = await payload.create({
      collection: 'notifications',
      data: {
        title: data.isUpdate ? `[Maintenance ${data.statusLabel}] ${data.title}` : `[Scheduled Maintenance] ${data.title}`,
        relatedMaintenance: typeof data.docId === 'string' ? parseInt(data.docId, 10) : data.docId,
        updateIndex: data.updateIndex,
        channel: 'both',
        status: 'draft',
        ...(data.audience as NotificationAudience | undefined),
        subject: data.isUpdate ? `[Maintenance ${data.statusLabel}] ${data.title}` : `[Scheduled Maintenance] ${data.title}`,
        emailBody,
        smsBody,
      },
    })
    return notification
  } catch (error) {
    console.error('[Maintenances] Failed to create notification:', error)
  }
}

