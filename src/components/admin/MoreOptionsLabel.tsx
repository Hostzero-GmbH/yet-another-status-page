'use client'

import { useDocumentInfo, useFormFields } from '@payloadcms/ui'

/**
 * Header of the "More options" section. Lists what the section offers while nothing is
 * set, and what is set once something is, so a folded section never hides a choice.
 */
export function MoreOptionsLabel() {
  const { collectionSlug } = useDocumentInfo()
  const values = useFormFields(([fields]) => ({
    audience: fields.audience?.value,
    autoStart: fields.autoStartOnSchedule?.value,
    autoComplete: fields.autoCompleteOnSchedule?.value,
  }))

  const inUse: string[] = []
  if (values.audience === 'selected') inUse.push('Notifies a chosen audience')
  if (values.autoStart === false) inUse.push('No automatic start')
  if (values.autoComplete === false) inUse.push('No automatic completion')

  const offers = ['who is notified', collectionSlug === 'maintenances' && 'automatic start and completion'].filter(Boolean)

  return (
    <span>
      More options
      <span style={{ fontWeight: 'normal', opacity: 0.7, marginLeft: '0.75em' }}>
        {inUse.length > 0 ? inUse.join(' · ') : offers.join(', ')}
      </span>
    </span>
  )
}
