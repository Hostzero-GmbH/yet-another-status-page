import { Subscribe } from '@/components/status/SubscribeDialog'
import type { BlockProps } from '../types'

export function SubscribeBlock({ block }: BlockProps<'subscribe'>) {
  return (
    <section className="mb-10 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-card p-6">
        <div>
          {block.heading && <h2 className="text-lg font-bold text-foreground">{block.heading}</h2>}
          {block.text && <p className="mt-1 text-sm text-muted-foreground">{block.text}</p>}
        </div>
        <Subscribe />
      </div>
    </section>
  )
}
