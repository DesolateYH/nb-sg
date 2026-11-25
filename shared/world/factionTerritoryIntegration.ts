/**
 * 九域势力领地的既有数据接线 —— 对齐图志 / 内容普查 / 地带，并桥接既有三国争夺。
 *
 * 为什么单独一层：factionTerritory 只认 (域, tick)，而城镇、地标、四带与三国争夺
 * 都已经在既有表里。本层只做逐域拼装与汇总，坐标/计数/名字一律现取，不抄坐标表，
 * 两端从同一 tick 现算，不进协议、不进存档。
 *
 * ⚠ 文案格式与「无地带域按行号归带」的兜底是 run5 蓝图下的 demo 自创内容。
 */
import {
  ALL_PROVINCES, PROVINCE_SIZE, provinceCell, worldAt, regionAtWorld,
  provinceContentCounts, type ProvinceId,
} from './worldBounds'
import { REGIONS, type RegionId } from './regions'
import {
  territoryClaims, territoryHoldAt, territoryBonusAt, territoryFactionOf,
} from './factionTerritory'
import { ZONES, factionZoneAt, factionName, type FactionId } from '../factionContest'

export interface TerritoryAtlasRow {
  province: ProvinceId
  factionName: string
  holder: ProvinceId
  holderName: string
  band: RegionId | null
  expPerMille: number
  landmarks: number
  waystations: number
  towns: number
}

/** 九域领地图志：逐行对齐内容普查、地带、归属与加成；坏 tick 给空 */
export function factionTerritoryAtlas(tick: number): TerritoryAtlasRow[] {
  if (!territoryHoldAt(ALL_PROVINCES[0], tick)) return []
  const census = provinceContentCounts()
  const claims = territoryClaims()
  return ALL_PROVINCES.map((province, i) => {
    const center = worldAt(province, PROVINCE_SIZE / 2, PROVINCE_SIZE / 2)!
    const hold = territoryHoldAt(province, tick)!
    return {
      province,
      factionName: claims[i].faction.name,
      holder: hold.holder,
      holderName: territoryFactionOf(hold.holder)!.name,
      band: regionAtWorld(center.x, center.y),
      expPerMille: territoryBonusAt(province, tick)!.expPerMille,
      landmarks: census[i].landmarks,
      waystations: census[i].waystations,
      towns: census[i].towns,
    }
  })
}

export interface HoldCensusRow {
  id: ProvinceId
  name: string
  count: number
}

export interface HoldCensus {
  total: number
  holders: HoldCensusRow[]
  text: string
}

/** 归属普查：按 ALL_PROVINCES 顺序统计各 holder 占了几域 */
export function factionHoldCensus(tick: number): HoldCensus | null {
  const rows = factionTerritoryAtlas(tick)
  if (rows.length === 0) return null
  const counts = new Map<ProvinceId, number>()
  for (const r of rows) counts.set(r.holder, (counts.get(r.holder) ?? 0) + 1)
  const holders = ALL_PROVINCES
    .filter((id) => counts.has(id))
    .map((id) => ({ id, name: territoryFactionOf(id)!.name, count: counts.get(id)! }))
  return {
    total: rows.length,
    holders,
    text: `九域归属 · ${rows.length} 域 · ${holders.length} 家`,
  }
}

export interface BandBonusRow {
  band: RegionId
  name: string
  expPerMille: number
  provinces: number
}

/**
 * 四带归属加成：每域按中心地带归带，中心不在旧地图四带的域按格栅行号兜底。
 * 汇总只做计数与整数相加，不重算加成公式。
 */
export function factionBandBonus(tick: number): BandBonusRow[] {
  const rows = factionTerritoryAtlas(tick)
  if (rows.length === 0) return []
  const byBand = new Map<RegionId, { exp: number; count: number }>()
  for (const r of rows) {
    const band = r.band ?? REGIONS[provinceCell(r.province)!.row % REGIONS.length].id
    const cur = byBand.get(band) ?? { exp: 0, count: 0 }
    cur.exp += r.expPerMille
    cur.count++
    byBand.set(band, cur)
  }
  return REGIONS.map((b) => {
    const cur = byBand.get(b.id) ?? { exp: 0, count: 0 }
    return { band: b.id, name: b.name, expPerMille: cur.exp, provinces: cur.count }
  })
}

export interface ContestBridgeRow {
  band: (typeof ZONES)[number]
  contestHolder: FactionId
  contestName: string
  territories: number
}

/** 三国争夺桥接：既有 factionZoneAt 的 holder 与九域地带计数并排，坏 tick 不查 */
export function factionContestBridge(tick: number): ContestBridgeRow[] | null {
  const rows = factionTerritoryAtlas(tick)
  if (rows.length === 0) return null
  const out: ContestBridgeRow[] = []
  for (const zone of ZONES) {
    const hold = factionZoneAt(tick, zone)
    if (!hold) return null
    out.push({
      band: zone,
      contestHolder: hold.holder,
      contestName: factionName(hold.holder),
      territories: rows.filter((r) => r.band === zone).length,
    })
  }
  return out
}
