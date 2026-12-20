import { RichText } from '@/components/RichText'
import type { BlockProps } from '../types'

export function RichTextBlock({ block }: BlockProps<'richText'>) {
  if (!block.content) return null
  return (
    <section className="mb-10 animate-fade-in">
      <RichText
        content={block.content}
        className="space-y-4 text-foreground [&_strong]:font-semibold [&_em]:italic [&_u]:underline [&_s]:line-through [&_a]:text-primary [&_a]:underline [&_a]:hover:text-primary/80"
      />
    </section>
  )
}
