import { describe, expect, it } from 'vitest'
import { computeOverallStatus, visibleMaintenanceWhere } from './status'

const services = (...statuses: string[]) => statuses.map((status) => ({ status })) as never

describe('computeOverallStatus', () => {
  it('is operational without services or issues', () => {
    expect(computeOverallStatus([], {})).toBe('operational')
    expect(computeOverallStatus(services('operational', 'operational'), {})).toBe('operational')
  })

  it('reports the worst service status', () => {
    expect(computeOverallStatus(services('degraded', 'operational'), {})).toBe('degraded')
    expect(computeOverallStatus(services('degraded', 'major', 'partial'), {})).toBe('major')
    expect(computeOverallStatus(services('maintenance', 'degraded'), {})).toBe('degraded')
  })

  it('lets maintenance mode override everything', () => {
    expect(computeOverallStatus(services('major'), { maintenanceModeEnabled: true })).toBe('maintenance')
  })
})

describe('visibleMaintenanceWhere', () => {
  it('keeps finished maintenances for the retention window', () => {
    const before = Date.now()
    const where = visibleMaintenanceWhere({ maintenanceTerminalRetentionHours: 2 })
    const completed = where.or![3] as { and: [unknown, { completedAt: { greater_than: string } }] }
    const cutoff = new Date(completed.and[1].completedAt.greater_than).getTime()
    expect(before - cutoff).toBeGreaterThanOrEqual(2 * 3600 * 1000 - 1000)
    expect(before - cutoff).toBeLessThan(2 * 3600 * 1000 + 5000)
  })
})
