import { describe, it, expect } from 'vitest'
import {
  territoryFactionOf, territoryClaims, territoryHoldAt, territoryBonusAt,
  TERRITORY_PERIOD_TICKS,
} from '../shared/world/factionTerritory'
import {
  ALL_PROVINCES, neighborProvinces, provinceContentCounts,
} from '../shared/world/worldBounds'
import { TICK_RATE } from '../shared/constants'

describe('factionTerritory 九域势力核心', () => {
  it('九域各有势力，未知 id 与原型链键查不到', () => {
    for (const id of ALL_PROVINCES) {
      const f = territoryFactionOf(id)!
      expect(f.province).toBe(id)
      expect(f.name.length).toBeGreaterThan(0)
      expect(f.creed.length).toBeGreaterThan(0)
      expect(Number.isInteger(f.color)).toBe(true)
    }
    expect(territoryFactionOf('nope')).toBeNull()
    expect(territoryFactionOf('toString')).toBeNull()
    expect(territoryFactionOf('')).toBeNull()
  })

  it('领地声明逐域从内容普查派生势力强度，邻居对称且确定', () => {
    const rows = territoryClaims()
    const census = provinceContentCounts()
    expect(rows).toHaveLength(9)
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i]
      expect(r.province).toBe(ALL_PROVINCES[i])
      expect(r.faction).toEqual(territoryFactionOf(r.province))
      expect(r.power).toBe(10 + census[i].landmarks * 3 + census[i].waystations * 2 + census[i].towns * 5)
      expect(r.neighbors).toEqual(neighborProvinces(r.province))
      for (const n of r.neighbors) expect(neighborProvinces(n)).toContain(r.province)
    }
    expect(territoryClaims()).toEqual(rows)
  })

  it('归属从 tick 轮换，holder 只能是本域或邻域，坏输入不查', () => {
    for (const id of ALL_PROVINCES) {
      const h = territoryHoldAt(id, 946)!
      expect([id, ...neighborProvinces(id)!]).toContain(h.holder)
      expect(h.remainS).toBeGreaterThan(0)
      expect(h.remainS).toBeLessThanOrEqual(TERRITORY_PERIOD_TICKS / TICK_RATE)
      expect(territoryHoldAt(id, 946)).toEqual(h)
    }
    for (const bad of [-1, NaN, Infinity, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
      expect(territoryHoldAt('zhongzhou', bad)).toBeNull()
    }
    expect(territoryHoldAt('nope', 0)).toBeNull()
    expect(territoryHoldAt('toString', 0)).toBeNull()
  })

  it('势力加成为整数、有界、确定，坏输入不查', () => {
    for (const id of ALL_PROVINCES) {
      const b = territoryBonusAt(id, 946)!
      expect(Number.isInteger(b.expPerMille) && Number.isInteger(b.dmgPerMille)).toBe(true)
      expect(b.expPerMille).toBeGreaterThanOrEqual(0)
      expect(b.expPerMille).toBeLessThanOrEqual(120)
      expect(b.dmgPerMille).toBe(Math.floor(b.expPerMille / 2))
      expect(territoryBonusAt(id, 946)).toEqual(b)
    }
    expect(territoryBonusAt('nope', 0)).toBeNull()
    expect(territoryBonusAt('zhongzhou', NaN)).toBeNull()
  })

  it('势力表只读，调用方改不动共享数据', () => {
    const f = territoryFactionOf('zhongzhou')!
    expect(Object.isFrozen(f)).toBe(true)
    expect(() => { (f as any).name = 'X' }).toThrow()
    expect(territoryFactionOf('zhongzhou')!.name).toBe(f.name)
  })
})
