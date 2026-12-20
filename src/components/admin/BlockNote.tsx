'use client'

/** Explanatory text inside a block in the page editor. */
export function BlockNote({ text }: { text: string }) {
  return (
    <p className="field-description" style={{ margin: '0 0 var(--base)', maxWidth: '70ch' }}>
      {text}
    </p>
  )
}
