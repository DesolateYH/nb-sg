import { describe, it, expect } from 'vitest'
import {
  factionTerritoryAtlas, factionHoldCensus, factionBandBonus, factionContestBridge,
} from '../shared/world/factionTerritoryIntegration'
import {
  ALL_PROVINCES, PROVINCE_SIZE, worldAt, regionAtWorld, provinceContentCounts,
} from '../shared/world/worldBounds'
import {
  territoryClaims, territoryHoldAt, territoryBonusAt, territoryFactionOf,
} from '../shared/world/factionTerritory'
import { REGIONS } from '../shared/world/regions'
import { ZONES, factionName } from '../shared/factionContest'

describe('factionTerritory 与既有世界数据集成', () => {
  it('领地图志逐行对齐内容普查、地带、归属与加成', () => {
    const rows = factionTerritoryAtlas(946)
    const census = provinceContentCounts()
    const claims = territoryClaims()
    expect(rows).toHaveLength(9)
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i]
      expect(r.province).toBe(ALL_PROVINCES[i])
      expect(r.factionName).toBe(claims[i].faction.name)
      expect(r.holder).toBe(territoryHoldAt(r.province, 946)!.holder)
      expect(r.holderName).toBe(territoryFactionOf(r.holder)!.name)
      expect(r.expPerMille).toBe(territoryBonusAt(r.province, 946)!.expPerMille)
      expect(r.landmarks).toBe(census[i].landmarks)
      expect(r.waystations).toBe(census[i].waystations)
      expect(r.towns).toBe(census[i].towns)
      const center = worldAt(r.province, PROVINCE_SIZE / 2, PROVINCE_SIZE / 2)!
      expect(r.band).toBe(regionAtWorld(center.x, center.y))
    }
    expect(factionTerritoryAtlas(946)).toEqual(rows)
    expect(factionTerritoryAtlas(NaN)).toEqual([])
  })

  it('归属普查覆盖九域，holder 名可读，坏 tick 不查', () => {
    const c = factionHoldCensus(946)!
    expect(c.total).toBe(9)
    expect(c.holders.reduce((n, h) => n + h.count, 0)).toBe(9)
    for (const h of c.holders) {
      expect(ALL_PROVINCES).toContain(h.id)
      expect(h.name).toBe(territoryFactionOf(h.id)!.name)
      expect(h.count).toBeGreaterThan(0)
    }
    expect(c.text).toContain('9')
    expect(factionHoldCensus(946)).toEqual(c)
    for (const bad of [-1, NaN, Infinity]) expect(factionHoldCensus(bad)).toBeNull()
  })

  it('四带归属加成按域计数汇总，坏 tick 给空', () => {
    const rows = factionBandBonus(946)
    expect(rows).toHaveLength(REGIONS.length)
    expect(rows.reduce((n, r) => n + r.provinces, 0)).toBe(9)
    for (const r of rows) {
      expect(REGIONS.map((b) => b.id)).toContain(r.band)
      expect(r.name.length).toBeGreaterThan(0)
      expect(Number.isInteger(r.expPerMille)).toBe(true)
    }
    expect(factionBandBonus(946)).toEqual(rows)
    expect(factionBandBonus(NaN)).toEqual([])
  })

  it('三国争夺桥接沿用既有 factionContest 读数，坏 tick 不查', () => {
    const rows = factionContestBridge(946)!
    expect(rows).toHaveLength(ZONES.length)
    for (const r of rows) {
      expect(ZONES).toContain(r.band)
      expect(r.contestName).toBe(factionName(r.contestHolder))
      expect(r.contestName.length).toBeGreaterThan(0)
      expect(Number.isInteger(r.territories)).toBe(true)
    }
    expect(factionContestBridge(946)).toEqual(rows)
    for (const bad of [-1, NaN, Infinity]) expect(factionContestBridge(bad)).toBeNull()
  })
})
