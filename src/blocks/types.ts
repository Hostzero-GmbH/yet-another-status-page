import type { Incident, Maintenance, Page, Setting } from '@/payload-types'
import type { DateTimeConfig } from '@/lib/datetime'
import type { WeekData } from './HistoryWeek/load'

export type LayoutBlock = NonNullable<Page['layout']>[number]
export type BlockType = LayoutBlock['blockType']
export type BlockOf<T extends BlockType> = Extract<LayoutBlock, { blockType: T }>

/**
 * What a block can rely on besides its own fields. Incident, maintenance and week are only
 * set on the page type that is about them.
 */
export interface PageContext {
  settings: Setting
  dt: DateTimeConfig
  incident?: Incident
  maintenance?: Maintenance
  week?: WeekData
}

export interface BlockProps<T extends BlockType> {
  block: BlockOf<T>
  ctx: PageContext
}
