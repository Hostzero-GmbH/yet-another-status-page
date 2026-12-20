import Link from 'next/link'
import { IncidentTimelineWithLinks } from '@/components/status/IncidentTimeline'
import type { BlockProps } from '../types'
import { blockLimits, clamp } from '../configs'
import { loadRecentIncidentDays } from './load'

export async function IncidentHistoryBlock({ block, ctx }: BlockProps<'incidentHistory'>) {
  const days = await loadRecentIncidentDays(clamp(block.days, blockLimits.incidentDays), ctx.dt)

  return (
    <section className="mb-10 animate-fade-in">
      {block.heading && <h2 className="mb-6 text-xl font-bold text-foreground">{block.heading}</h2>}
      <IncidentTimelineWithLinks days={days} />
      {block.showHistoryLink && (
        <div className="mt-6 text-center">
          <Link href="/history" className="text-sm font-medium text-primary hover:text-primary/80 transition-colors">
            ← View incident history
          </Link>
        </div>
      )}
    </section>
  )
}
