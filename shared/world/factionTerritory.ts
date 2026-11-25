/**
 * 九域势力领地 —— 每域一个势力，邻居可争夺，归属从 tick 轮换。
 *
 * 为什么单独一层：九域地图铺开后需要「谁占着这块地」的可复用读数，供边境争端、
 * 归属加成、地图旗色使用。势力 id 直接复用 ProvinceId，不新增任何 id 联合类型；
 * 归属与加成全部从 tick / 既有内容普查 / 邻域现算，两端同值，不进协议、不进存档。
 *
 * ⚠ 势力名称、格言、旗色、轮换周期与加成量级均为 run5 蓝图下的 demo 自创
 *   （官方无九域势力系统）。
 */
import { TICK_RATE } from '../constants'
import {
  ALL_PROVINCES, provinceCell, neighborProvinces, provinceContentCounts,
  type ProvinceId,
} from './worldBounds'

export type TerritoryFactionId = ProvinceId

export interface TerritoryFaction {
  province: TerritoryFactionId
  name: string
  creed: string
  color: number
}

const SEEDS: Record<ProvinceId, { name: string; creed: string; color: number }> = {
  beimo: { name: '寒岭盟', creed: '雪压不弯，盟约不改。', color: 0x9fc4de },
  tianqiong: { name: '凌霄宗', creed: '天高路远，心自为梯。', color: 0xc8b6ea },
  donglai: { name: '日出帮', creed: '迎着日头赶路，不问归期。', color: 0xf0b27a },
  xichui: { name: '西陲客', creed: '关山万里，客即是家。', color: 0xd8a05a },
  zhongzhou: { name: '中州会', creed: '中州一统，市井皆安。', color: 0xb8c46a },
  donghai: { name: '潮生会', creed: '潮来有信，人言有凭。', color: 0x6fc4c0 },
  huoshan: { name: '熔火部', creed: '火不炼金，只炼人心。', color: 0xe07a5a },
  youxu: { name: '幽墟守', creed: '门后有事，守门有人。', color: 0x8a86b8 },
  nanjiang: { name: '南疆寨', creed: '瘴深处，自有活路。', color: 0x86b878 },
}

const FACTIONS = new Map<ProvinceId, TerritoryFaction>()
for (const id of ALL_PROVINCES) {
  const s = SEEDS[id]
  FACTIONS.set(id, Object.freeze({ province: id, name: s.name, creed: s.creed, color: s.color }))
}

/** 域 id → 势力；未知 id（含原型链键）返回 null */
export function territoryFactionOf(id: string): TerritoryFaction | null {
  if (typeof id !== 'string') return null
  return FACTIONS.get(id as ProvinceId) ?? null
}

export interface TerritoryClaim {
  province: ProvinceId
  faction: TerritoryFaction
  /** 势力强度：既有内容普查现算，内容越多越难被夺 */
  power: number
  neighbors: ProvinceId[]
}

/** 九域领地声明：势力强度与邻居全部从既有数据现算 */
export function territoryClaims(): TerritoryClaim[] {
  const census = provinceContentCounts()
  return ALL_PROVINCES.map((province, i) => Object.freeze({
    province,
    faction: FACTIONS.get(province)!,
    power: 10 + census[i].landmarks * 3 + census[i].waystations * 2 + census[i].towns * 5,
    neighbors: neighborProvinces(province) ?? [],
  }))
}

/** 一面旗的时长：4 分钟，够打一趟又不至于一成不变 */
export const TERRITORY_PERIOD_TICKS = TICK_RATE * 4 * 60

export interface TerritoryHold {
  holder: ProvinceId
  /** 这面旗还剩多少秒 */
  remainS: number
}

function validTick(tick: number): boolean {
  return Number.isFinite(tick) && Number.isInteger(tick)
    && tick >= 0 && tick <= Number.MAX_SAFE_INTEGER
}

/**
 * 此刻这域归谁：候选是本域与所有邻域，按周期 + 格栅坐标错开相位，
 * 九域不会同一秒一起翻旗。坏 tick / 未知域返回 null。
 */
export function territoryHoldAt(id: string, tick: number): TerritoryHold | null {
  const faction = territoryFactionOf(id)
  if (!faction || !validTick(tick)) return null
  const cell = provinceCell(id as ProvinceId)!
  const candidates = [faction.province, ...(neighborProvinces(id) ?? [])]
  const cycle = Math.floor(tick / TERRITORY_PERIOD_TICKS) + cell.col + cell.row
  const holder = candidates[((cycle % candidates.length) + candidates.length) % candidates.length]
  return {
    holder,
    remainS: (TERRITORY_PERIOD_TICKS - (tick % TERRITORY_PERIOD_TICKS)) / TICK_RATE,
  }
}

export interface TerritoryBonus {
  /** 千分比经验加成，整数 */
  expPerMille: number
  /** 千分比伤害加成，整数 */
  dmgPerMille: number
}

/** 归属加成：持有者势力强度换整数千分比，上限 120‰，坏输入不查 */
export function territoryBonusAt(id: string, tick: number): TerritoryBonus | null {
  const hold = territoryHoldAt(id, tick)
  if (!hold) return null
  const claim = territoryClaims().find((c) => c.province === hold.holder)!
  const expPerMille = Math.min(120, 20 + claim.power)
  return { expPerMille, dmgPerMille: Math.floor(expPerMille / 2) }
}

export interface TerritoryDispute {
  a: ProvinceId
  b: ProvinceId
  aHolder: ProvinceId
  bHolder: ProvinceId
  /** 两边势力强度差的绝对值，整数 */
  tension: number
  /** 这处争端还剩多少秒换旗 */
  remainS: number
}

/**
 * 当前所有边境争端：只取相邻域对且按格栅顺序去重，双方 holder 必须真的不同。
 * 坏 tick 整表返回空，不给「一半算出来」的争端；每行都是新副本。
 */
export function territoryDisputes(tick: number): TerritoryDispute[] {
  if (!validTick(tick)) return []
  const claims = territoryClaims()
  const powerOf = new Map(claims.map((c) => [c.province, c.power]))
  const out: TerritoryDispute[] = []
  for (const c of claims) {
    const ha = territoryHoldAt(c.province, tick)!
    const ia = ALL_PROVINCES.indexOf(c.province)
    for (const n of c.neighbors) {
      if (ALL_PROVINCES.indexOf(n) <= ia) continue
      const hb = territoryHoldAt(n, tick)!
      if (ha.holder === hb.holder) continue
      out.push({
        a: c.province,
        b: n,
        aHolder: ha.holder,
        bHolder: hb.holder,
        tension: Math.abs(c.power - powerOf.get(n)!),
        remainS: Math.min(ha.remainS, hb.remainS),
      })
    }
  }
  return out
}

/** 某域参与的争端；未知域（含原型链键）与坏 tick 返回空 */
export function territoryDisputeAt(id: string, tick: number): TerritoryDispute[] {
  if (typeof id !== 'string' || !territoryFactionOf(id)) return []
  return territoryDisputes(tick).filter((r) => r.a === id || r.b === id)
}
