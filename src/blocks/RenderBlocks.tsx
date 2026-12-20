import type { ComponentType } from 'react'
import { BackLinkBlock } from './BackLink'
import { HistoryWeekBlock } from './HistoryWeek'
import { IncidentHistoryBlock } from './IncidentHistory'
import { IncidentSummaryBlock } from './IncidentSummary'
import { IncidentUpdatesBlock } from './IncidentUpdates'
import { LegendBlock } from './Legend'
import { MaintenanceSummaryBlock } from './MaintenanceSummary'
import { MaintenanceUpdatesBlock } from './MaintenanceUpdates'
import { MaintenancesBlock } from './Maintenances'
import { RichTextBlock } from './RichText'
import { ServicesBlock } from './Services'
import { StatusBannerBlock } from './StatusBanner'
import { SubscribeBlock } from './Subscribe'
import type { BlockProps, BlockType, LayoutBlock, PageContext } from './types'

/** One component per block type. The type makes a block without a component a compile error. */
const components: { [T in BlockType]: ComponentType<BlockProps<T>> } = {
  statusBanner: StatusBannerBlock,
  services: ServicesBlock,
  legend: LegendBlock,
  maintenances: MaintenancesBlock,
  incidentHistory: IncidentHistoryBlock,
  richText: RichTextBlock,
  subscribe: SubscribeBlock,
  backLink: BackLinkBlock,
  incidentSummary: IncidentSummaryBlock,
  incidentUpdates: IncidentUpdatesBlock,
  maintenanceSummary: MaintenanceSummaryBlock,
  maintenanceUpdates: MaintenanceUpdatesBlock,
  historyWeek: HistoryWeekBlock,
}

export function RenderBlocks({ blocks, ctx }: { blocks: LayoutBlock[] | null | undefined; ctx: PageContext }) {
  return (
    <>
      {(blocks || []).map((block, index) => {
        const Component = components[block.blockType] as ComponentType<BlockProps<BlockType>> | undefined
        if (!Component) return null
        return <Component key={block.id || index} block={block} ctx={ctx} />
      })}
    </>
  )
}
