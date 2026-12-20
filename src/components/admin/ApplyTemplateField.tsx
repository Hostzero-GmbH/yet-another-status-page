'use client'

import { Button, FieldLabel, SelectInput, useDocumentInfo, useForm, useServerFunctions } from '@payloadcms/ui'
import { useEffect, useState } from 'react'
import { isTemplatedCollection, templateTargets, templateValues } from '@/core/templates'

type Template = { id: number | string; name: string } & Record<string, unknown>

/**
 * "Start from a template" at the top of a new incident or maintenance. Applying a template
 * fills in the form; nothing is saved until the editor saves.
 */
export function ApplyTemplateField() {
  const { id, collectionSlug, docPermissions, getDocPreferences } = useDocumentInfo()
  const { getData, dispatchFields, setModified } = useForm()
  const { getFormState } = useServerFunctions()

  const [templates, setTemplates] = useState<Template[] | null>(null)
  const [selected, setSelected] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [applied, setApplied] = useState<string | null>(null)

  // Templates start a document; an existing one is changed through its fields and updates
  const target = !id && isTemplatedCollection(collectionSlug) ? collectionSlug : null
  const templateSlug = target ? templateTargets[target].templates : null

  useEffect(() => {
    if (!templateSlug) return
    const controller = new AbortController()

    fetch(`/api/${templateSlug}?limit=200&depth=0&sort=name`, { credentials: 'include', signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        setTemplates((await response.json()).docs ?? [])
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return
        setTemplates([])
        setError(`Templates could not be loaded (${cause instanceof Error ? cause.message : 'unknown error'}).`)
      })

    return () => controller.abort()
  }, [templateSlug])

  if (!target || !templateSlug) return null

  const apply = async () => {
    const template = templates?.find((candidate) => String(candidate.id) === selected)
    if (!template) return

    setBusy(true)
    setError(null)
    setApplied(null)
    try {
      // Let Payload build the form from the merged data, the same way it resets a form.
      // That creates array rows with ids of their own and renders rich text correctly.
      const { state } = await getFormState({
        collectionSlug: target,
        data: { ...getData(), ...templateValues(target, template) },
        docPermissions,
        docPreferences: await getDocPreferences(),
        operation: 'create',
        renderAllFields: true,
        schemaPath: target,
        skipValidation: true,
      })
      if (!state) throw new Error('no form state returned')

      dispatchFields({ type: 'REPLACE_STATE', state, optimize: false })
      setModified(true)
      setApplied(template.name)
    } catch (cause) {
      setError(`The template could not be applied (${cause instanceof Error ? cause.message : 'unknown error'}).`)
    } finally {
      setBusy(false)
    }
  }

  const hasTemplates = Boolean(templates && templates.length > 0)

  return (
    <div className="field-type" style={{ marginBottom: 'var(--base)' }}>
      <FieldLabel label="Start from a template" htmlFor="field-applyTemplate" />
      {hasTemplates ? (
        <div style={{ display: 'flex', gap: 'calc(var(--base) / 2)', alignItems: 'center' }}>
          <div style={{ flex: 1 }}>
            <SelectInput
              path="applyTemplate"
              name="applyTemplate"
              options={templates!.map((template) => ({ label: template.name, value: String(template.id) }))}
              value={selected || undefined}
              onChange={(option) => setSelected(option && !Array.isArray(option) ? String(option.value) : '')}
              placeholder="Select a template"
            />
          </div>
          <Button buttonStyle="secondary" size="medium" disabled={!selected || busy} onClick={apply} margin={false}>
            {busy ? 'Applying…' : 'Apply template'}
          </Button>
        </div>
      ) : (
        !error && (
          <p className="field-description" style={{ margin: 0 }}>
            {templates === null ? (
              'Loading templates…'
            ) : (
              <>
                No templates yet. <a href={`/admin/collections/${templateSlug}/create`}>Create one</a> to reuse titles,
                affected services and texts.
              </>
            )}
          </p>
        )
      )}
      {applied && !error && (
        <p className="field-description" role="status" style={{ margin: 'calc(var(--base) / 4) 0 0' }}>
          Filled in from "{applied}". Review the fields below, then save.
        </p>
      )}
      {error && (
        <p role="alert" style={{ margin: 'calc(var(--base) / 4) 0 0', color: 'var(--theme-error-500)' }}>
          {error}
        </p>
      )}
    </div>
  )
}
