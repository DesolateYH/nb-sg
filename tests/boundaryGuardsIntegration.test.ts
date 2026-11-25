import { describe, it, expect } from 'vitest'
import {
  guardedLandmarks, guardedWaystations, guardedPasses, guardedWeatherZones,
  boundaryGuardSummary,
} from '../shared/world/boundaryGuardsIntegration'
import {
  worldLandmarks, worldWaystations, provinceAt,
} from '../shared/world/worldBounds'
import { mountainPassAnchors } from '../shared/world/mountainRanges'
import { worldWeatherZones } from '../shared/world/worldWeatherIntegration'

describe('boundaryGuards 与既有世界数据集成', () => {
  it('地标 / 驿站锚点逐条过守门，坐标与域反查一致', () => {
    const lm = guardedLandmarks()
    const ws = guardedWaystations()
    expect(lm.rows).toHaveLength(worldLandmarks().length)
    expect(ws.rows).toHaveLength(worldWaystations().length)
    expect(lm.skipped).toBe(0)
    expect(ws.skipped).toBe(0)
    for (const r of [...lm.rows, ...ws.rows]) {
      expect(r.point).toEqual({ x: r.x, y: r.y })
      expect(r.province).toBe(provinceAt(r.x, r.y))
      expect(r.category).toBe('inside')
    }
    expect(guardedLandmarks()).toEqual(lm)
    expect(guardedWaystations()).toEqual(ws)
  })

  it('山口锚点逐条过海拔与世界点守门', () => {
    const g = guardedPasses()
    expect(g.rows).toHaveLength(mountainPassAnchors().length)
    expect(g.skipped).toBe(0)
    for (const r of g.rows) {
      expect(r.id).toMatch(/^.+-pass-\d+$/)
      expect(r.point).toEqual({ x: r.x, y: r.y })
      expect(Number.isFinite(r.altitude)).toBe(true)
      expect(r.province).toBe(provinceAt(r.x, r.y))
    }
    expect(guardedPasses()).toEqual(g)
  })

  it('九域天气分区过世界点与天气守门，坏 tick 整表跳过', () => {
    const g = guardedWeatherZones(946)
    expect(g.rows).toHaveLength(worldWeatherZones(946).length)
    expect(g.skipped).toBe(0)
    for (const r of g.rows) {
      expect(r.point).toEqual({ x: r.center.x, y: r.center.y })
      expect(r.weather).toEqual(worldWeatherZones(946).find((z) => z.province === r.province)!.weather)
    }
    const bad = guardedWeatherZones(NaN)
    expect(bad.rows).toEqual([])
    expect(bad.skipped).toBe(9)
  })

  it('汇总逐项对齐各表长度，确定且不改原始锚点', () => {
    const s = boundaryGuardSummary(946)!
    expect(s.landmarks).toBe(worldLandmarks().length)
    expect(s.waystations).toBe(worldWaystations().length)
    expect(s.passes).toBe(mountainPassAnchors().length)
    expect(s.zones).toBe(9)
    expect(s.text).toContain('全域守门')
    expect(boundaryGuardSummary(946)).toEqual(s)
    expect(boundaryGuardSummary(NaN)).toBeNull()
    const before = worldLandmarks()[0]
    const snap = { ...before }
    guardedLandmarks()
    expect(worldLandmarks()[0]).toEqual(snap)
  })
})
