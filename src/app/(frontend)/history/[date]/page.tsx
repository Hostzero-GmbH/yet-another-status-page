import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { loadWeek } from '@/blocks/HistoryWeek/load'
import { PageShell } from '@/blocks/PageShell'
import { getPage, isPreview, type SearchParams } from '@/blocks/page'
import { getSettings } from '@/lib/payload'
import {
  addZonedDays,
  dateFromSlug,
  formatShortDate,
  getWeekStart,
  resolveDateTimeConfig,
} from '@/lib/datetime'

export const dynamic = 'force-dynamic'
export const revalidate = 0

interface PageProps {
  params: Promise<{ date: string }>
  searchParams: SearchParams
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { date: dateSlug } = await params
  const settings = await getSettings()
  const dt = resolveDateTimeConfig(settings)
  const parsedDate = dateFromSlug(dateSlug, dt.timezone)
  
  if (!parsedDate) {
    return { title: 'Week Not Found' }
  }
  
  const weekStart = getWeekStart(parsedDate, dt.weekStartsOn, dt.timezone)
  const weekEnd = addZonedDays(weekStart, 6, dt.timezone)
  const weekRange = `${formatShortDate(weekStart, dt)} - ${formatShortDate(weekEnd, dt)}`
  
  const titleTemplate = settings.historyMetaTitle || 'Incidents: {{date}} - {{siteName}}'
  const descriptionTemplate = settings.historyMetaDescription || 'Status updates and incidents for {{siteName}} during {{date}}'
  
  const title = titleTemplate
    .replace(/\{\{date\}\}/g, weekRange)
    .replace(/\{\{siteName\}\}/g, settings.siteName)
  const description = descriptionTemplate
    .replace(/\{\{date\}\}/g, weekRange)
    .replace(/\{\{siteName\}\}/g, settings.siteName)

  return {
    title,
    description,
    openGraph: { title, description, type: 'website' },
    twitter: { card: 'summary', title, description },
  }
}

export default async function WeekPage({ params, searchParams }: PageProps) {
  const { date: dateSlug } = await params
  const settings = await getSettings()
  const dt = resolveDateTimeConfig(settings)

  const week = await loadWeek(dateSlug, dt)
  if (!week) notFound()

  // The running week is shown on the home page
  if (week.isCurrentWeek) {
    redirect(`/history/${week.previousWeekSlug}`)
  }

  const preview = await isPreview(searchParams)
  const page = await getPage('history', preview)

  return <PageShell page={page!} preview={preview} ctx={{ settings, dt, week }} />
}
