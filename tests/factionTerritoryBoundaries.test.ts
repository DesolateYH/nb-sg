import { describe, it, expect } from 'vitest'
import {
  territoryDisputes, territoryDisputeAt, TERRITORY_PERIOD_TICKS,
} from '../shared/world/factionTerritory'
import { ALL_PROVINCES, neighborProvinces } from '../shared/world/worldBounds'
import { TICK_RATE } from '../shared/constants'

describe('factionTerritory 边境争端与守门', () => {
  it('争端只取相邻域对，holder 真的不同，张力与剩余秒数有界', () => {
    const rows = territoryDisputes(946)
    expect(rows.length).toBeGreaterThan(0)
    expect(rows.length).toBeLessThanOrEqual(12)
    const seen = new Set<string>()
    for (const r of rows) {
      expect(ALL_PROVINCES).toContain(r.a)
      expect(ALL_PROVINCES).toContain(r.b)
      expect(neighborProvinces(r.a)).toContain(r.b)
      expect(r.aHolder).not.toBe(r.bHolder)
      expect(Number.isInteger(r.tension) && r.tension >= 0).toBe(true)
      expect(r.remainS).toBeGreaterThan(0)
      expect(r.remainS).toBeLessThanOrEqual(TERRITORY_PERIOD_TICKS / TICK_RATE)
      const key = [r.a, r.b].sort().join('|')
      expect(seen.has(key)).toBe(false)
      seen.add(key)
    }
    expect(territoryDisputes(946)).toEqual(rows)
  })

  it('坏 tick 不产出半张争端表', () => {
    for (const bad of [-1, NaN, Infinity, -Infinity, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
      expect(territoryDisputes(bad)).toEqual([])
      expect(territoryDisputeAt('zhongzhou', bad)).toEqual([])
    }
  })

  it('按域查询只返回含本域的争端，未知域与原型键不查', () => {
    const all = territoryDisputes(946)
    for (const id of ALL_PROVINCES) {
      expect(territoryDisputeAt(id, 946)).toEqual(all.filter((r) => r.a === id || r.b === id))
    }
    for (const bad of ['nope', 'toString', '', null]) {
      expect(territoryDisputeAt(bad as any, 946)).toEqual([])
    }
  })

  it('争端数据是副本，调用方改不动内部行', () => {
    const row = territoryDisputes(946)[0]
    const before = { ...row }
    ;(row as any).tension = -999
    expect(territoryDisputes(946)[0]).toEqual(before)
  })
})
