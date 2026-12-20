/**
 * Templates
 *
 * A template holds reusable values for a new incident or maintenance. It only ever fills in
 * a form that the editor then reviews and saves, so nothing here creates documents.
 */
export const templateTargets = {
  incidents: {
    templates: 'incident-templates',
    fields: ['title', 'affectedServices', 'updates'],
  },
  maintenances: {
    templates: 'maintenance-templates',
    fields: ['title', 'description', 'affectedServices', 'duration', 'autoStartOnSchedule', 'autoCompleteOnSchedule'],
  },
} as const

export type TemplatedCollection = keyof typeof templateTargets

export function isTemplatedCollection(slug: unknown): slug is TemplatedCollection {
  return typeof slug === 'string' && slug in templateTargets
}

const isEmpty = (value: unknown): boolean =>
  value === null || value === undefined || value === '' || (Array.isArray(value) && value.length === 0)

const toId = (value: unknown): unknown =>
  value && typeof value === 'object' && 'id' in value ? (value as { id: unknown }).id : value

/**
 * The values a template contributes to a new document.
 *
 * - Only the fields listed for the collection are taken, never status, ids or dates of
 *   the template itself.
 * - Empty template fields are left out, so they do not wipe what is already in the form.
 * - Update rows are rebuilt: a row id copied from the template would collide the second
 *   time the template is used, and an update is posted now, not when the template was written.
 */
export function templateValues(
  collection: TemplatedCollection,
  template: Record<string, unknown>,
  now: Date = new Date(),
): Record<string, unknown> {
  const values: Record<string, unknown> = {}

  for (const field of templateTargets[collection].fields) {
    const value = template[field]
    if (isEmpty(value)) continue

    if (field === 'affectedServices') {
      values[field] = (value as unknown[]).map(toId)
    } else if (field === 'updates') {
      values[field] = (value as Array<{ status?: unknown; message?: unknown }>).map((update) => ({
        status: update.status,
        message: update.message,
        createdAt: now.toISOString(),
      }))
    } else {
      values[field] = value
    }
  }

  return values
}
