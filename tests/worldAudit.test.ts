/**
 * 全域体检（shared/world/worldAudit.ts）的行为测试。
 *
 * 把各子系统的既有审计汇成一份报告：地标几何、普查合计、海岸港口、
 * 幽墟层级、商队路网、图志汇总。全部现算、纯读取、不进协议。
 */
import { describe, expect, it } from 'vitest'
import { worldAudit, auditWorldParts, worldConnectivity } from '../shared/world/worldAudit'
import { TRADE_ROUTES } from '../shared/world/tradeRoutes'
import { LAYERS, SEAL_GATES } from '../shared/world/underworld'

describe('worldAudit —— 全域体检核心', () => {
  it('真世界零问题，六个分项都在，报告可复现', () => {
    const report = worldAudit()
    expect(report.ok).toBe(true)
    expect(report.problems).toEqual([])
    expect(report.checked).toBeGreaterThan(0)
    expect(report.deterministic).toBe(true)
    expect(report.parts.landmarks).toBeGreaterThan(0)
    expect(report.parts.census).toBe(true)
    expect(report.parts.coastline).toBe(true)
    expect(report.parts.underworld).toBe(true)
    expect(report.parts.trade).toBe(true)
    expect(report.parts.atlas).toBe(true)
    expect(report).toEqual(worldAudit())
  })
})

