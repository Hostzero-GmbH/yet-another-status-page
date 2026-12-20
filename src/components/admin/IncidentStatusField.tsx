'use client'

import { SelectInput, useFormFields } from '@payloadcms/ui'
import { incidentStatusOptions } from '@/core/incidents'

/**
 * The incident's current status in the sidebar. The stored value is only written on save,
 * so this shows the status of the latest update in the form instead, and follows it as
 * updates are added, changed or filled in from a template.
 */
export function IncidentStatusField() {
  const status = useFormFields(([fields]) => {
    const rows = fields.updates?.rows?.length ?? 0
    return rows > 0 ? fields[`updates.${rows - 1}.status`]?.value : fields.status?.value
  })

  return (
    <SelectInput
      path="status"
      name="status"
      label="Current Status"
      description="The status of the latest update"
      options={[...incidentStatusOptions]}
      value={typeof status === 'string' ? status : undefined}
      readOnly
    />
  )
}
