import Link from 'next/link'
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { IncidentTimelineWithLinks } from '@/components/status/IncidentTimeline'
import { cn } from '@/lib/utils'
import type { BlockProps } from '../types'

const navButton = 'inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium'
const navLink = cn(navButton, 'text-foreground transition-all hover:bg-accent hover:text-accent-foreground')

export function HistoryWeekBlock({ block, ctx }: BlockProps<'historyWeek'>) {
  const week = ctx.week
  if (!week) return null

  const total = week.days.reduce((sum, day) => sum + day.incidents.length, 0)

  return (
    <div className="mb-10">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {block.heading && <h1 className="text-2xl font-bold text-foreground">{block.heading}</h1>}
          <p className="mt-1 text-sm text-muted-foreground">
            {total === 0 ? 'No incidents reported' : `${total} incident${total !== 1 ? 's' : ''} reported`}
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span>
            {week.weekStart} – {week.weekEnd}
          </span>
        </div>
      </div>

      <section className="mb-8 animate-fade-in">
        <IncidentTimelineWithLinks days={week.days} />
      </section>

      <div className="flex items-center justify-between border-t border-border pt-6">
        <Link href={`/history/${week.prevWeekSlug}`} className={navLink}>
          <ChevronLeft className="h-4 w-4" />
          Previous week
        </Link>

        {week.nextWeekSlug ? (
          <Link href={`/history/${week.nextWeekSlug}`} className={navLink}>
            Next week
            <ChevronRight className="h-4 w-4" />
          </Link>
        ) : (
          <span className={cn(navButton, 'text-muted-foreground opacity-50 cursor-not-allowed')}>
            Next week
            <ChevronRight className="h-4 w-4" />
          </span>
        )}
      </div>
    </div>
  )
}
