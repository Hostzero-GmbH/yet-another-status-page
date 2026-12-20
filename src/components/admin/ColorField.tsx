'use client'

import { FieldDescription, FieldError, FieldLabel, useField } from '@payloadcms/ui'
import type { TextFieldClientComponent } from 'payload'

const HEX6 = /^#[0-9a-f]{6}$/i

/** A text field for a hex color with the browser's color picker next to it. */
export const ColorField: TextFieldClientComponent = ({ field, path }) => {
  const { value, setValue, showError, errorMessage } = useField<string>({ path })
  const color = value ?? ''
  const description = field.admin?.description

  return (
    <div className={`field-type text${showError ? ' error' : ''}`} style={{ width: field.admin?.width }}>
      <FieldLabel label={field.label} path={path} required={field.required} />
      <div className="field-type__wrap">
        {showError && <FieldError message={errorMessage} path={path} showError />}
        <div style={{ display: 'flex', gap: 'calc(var(--base) / 2)', alignItems: 'stretch' }}>
          <input
            type="color"
            aria-label={`${typeof field.label === 'string' ? field.label : 'Color'} picker`}
            value={HEX6.test(color) ? color : '#000000'}
            onChange={(event) => setValue(event.target.value)}
            style={{
              width: 'calc(var(--base) * 2)',
              height: 'auto',
              padding: 2,
              border: '1px solid var(--theme-elevation-150)',
              borderRadius: 'var(--style-radius-s)',
              background: 'var(--theme-input-bg)',
              cursor: 'pointer',
            }}
          />
          <input
            id={`field-${path.replace(/\./g, '__')}`}
            type="text"
            name={path}
            value={color}
            placeholder="#2563eb"
            onChange={(event) => setValue(event.target.value)}
            style={{ maxWidth: '12em' }}
          />
        </div>
      </div>
      {description && <FieldDescription description={description} path={path} />}
    </div>
  )
}
