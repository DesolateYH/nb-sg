/**
 * 九域浮空岛 —— 把「天上有岛、岛间靠天桥相连、气流把人送上去」变成一张能算路的图。
 *
 * 为什么要做：大世界是 3×3 九域格栅，天穹与幽墟这些高处本来只能靠文案想象。浮空岛层
 * 给每一域配一座浮岛、给相邻的岛连上天桥，并把海拔切成四带。玩家真正关心的问题从
 * 「那座岛有多高」变成「从脚下这座岛出发，花多少体力、经哪几道天桥能到那座岛」。
 *
 * 和 gateNetwork 一样是纯数据派生：不进协议、不进存档、不新增 MobType/ItemId/
 * WaystationId；岛、桥、气流的数据与数值全是 demo 自创。
 */
import { adjacentGates, gateBetween, gateNodeName, type Gate, type GateId, type GateNode } from './gateNetwork'
import { CENTER_X, CENTER_Y, MAP_H, MAP_W } from '../constants'
import { nearestTown } from './towns'
import { regionAt, type RegionId } from './regions'

/** 九座浮空岛，与九域一一对应 */
export type SkyIslandId =
  | 'si-zhongzhou' | 'si-beimo' | 'si-tianqiong' | 'si-donglai'
  | 'si-xichui' | 'si-donghai' | 'si-huoshan' | 'si-youxu' | 'si-nanjiang'

export interface SkyIsland {
  id: SkyIslandId
  /** 岛名。demo 自创 */
  name: string
  /** 所在的域。复用 gateNetwork 的域 id，不另造一套 */
  province: GateNode
  /** 在九域格栅里的格。0..2，中州居中 (1,1) */
  col: number
  row: number
  /** 海拔（米）。决定所在高度带 */
  altitude: number
  /** 岛面半径（世界坐标） */
  radius: number
  /** 岛心上升气流的强度，风越大越难站稳 */
  wind: number
}

export const SKY_ISLANDS: readonly SkyIsland[] = [
  { id: 'si-zhongzhou', name: '中州浮台', province: 'zhongzhou', col: 1, row: 1, altitude: 1200, radius: 900, wind: 1 },
  { id: 'si-beimo', name: '北漠冰屿', province: 'beimo', col: 0, row: 0, altitude: 2600, radius: 700, wind: 3 },
  { id: 'si-tianqiong', name: '天穹白玉京', province: 'tianqiong', col: 1, row: 0, altitude: 1800, radius: 800, wind: 2 },
  { id: 'si-donglai', name: '东莱云岫', province: 'donglai', col: 2, row: 0, altitude: 1700, radius: 750, wind: 1 },
  { id: 'si-xichui', name: '西陲低屿', province: 'xichui', col: 0, row: 1, altitude: 700, radius: 820, wind: 1 },
  { id: 'si-donghai', name: '东海蜃楼', province: 'donghai', col: 2, row: 1, altitude: 1500, radius: 780, wind: 2 },
  { id: 'si-huoshan', name: '火山熔屿', province: 'huoshan', col: 0, row: 2, altitude: 2100, radius: 690, wind: 3 },
  { id: 'si-youxu', name: '幽墟玄台', province: 'youxu', col: 1, row: 2, altitude: 2600, radius: 720, wind: 4 },
  { id: 'si-nanjiang', name: '南疆翠屿', province: 'nanjiang', col: 2, row: 2, altitude: 1400, radius: 760, wind: 2 },
]

/** 遍历顺序固定，配「只在严格更小时改写」保证最短路确定 */
export const SKY_ISLAND_IDS: readonly SkyIslandId[] = SKY_ISLANDS.map((i) => i.id)
const ISLAND_SET = new Set<string>(SKY_ISLAND_IDS)
const ISLAND_BY_ID = new Map<string, SkyIsland>(SKY_ISLANDS.map((i) => [i.id, i]))

/** id 是不受信任的输入（存档 / 消息），收窄后再查表；原型链键查不到 */
export function isSkyIslandId(v: unknown): v is SkyIslandId {
  return typeof v === 'string' && ISLAND_SET.has(v)
}

export function skyIslandOf(id: unknown): SkyIsland | null {
  return isSkyIslandId(id) ? ISLAND_BY_ID.get(id)! : null
}

/** 高度带。max=Infinity 表示没有上界 */
export interface AltitudeBand {
  id: string
  name: string
  min: number
  max: number
}

/**
 * 四带：低空 / 云海 / 天穹 / 罡风。demo 自创的分界值。
 * 左闭右开：正好落在分界线上算进更高一带，不存在「两带都算」的歧义。
 */
export const ALTITUDE_BANDS: readonly AltitudeBand[] = [
  { id: 'low', name: '低空', min: 0, max: 800 },
  { id: 'cloud', name: '云海', min: 800, max: 1600 },
  { id: 'high', name: '天穹', min: 1600, max: 2400 },
  { id: 'storm', name: '罡风', min: 2400, max: Infinity },
]

/** 海拔所在带；非有限 / 负海拔不产出假带 */
export function altitudeBand(alt: number): AltitudeBand | null {
  if (!Number.isFinite(alt) || alt < 0) return null
  for (const b of ALTITUDE_BANDS) if (alt >= b.min && alt < b.max) return b
  return null
}

/** 某高度带里的浮岛；未知带 id 给空数组 */
export function skyIslandsInBand(id: unknown): SkyIsland[] {
  if (typeof id !== 'string') return []
  return SKY_ISLANDS.filter((i) => altitudeBand(i.altitude)?.id === id)
}

/** 天桥：两岛之间的可通行连线，cost 是过桥体力 */
export interface SkyBridge {
  id: string
  from: SkyIslandId
  to: SkyIslandId
  /** 过桥体力 */
  cost: number
  /** 桥长（世界坐标），呈现 / 审计用 */
  length: number
}

/**
 * 十二道天桥，覆盖九岛的相邻格栅对，再加一条跨带长桥。
 * 数值 demo 自创；cost 同时是 Dijkstra 的边权。
 */
export const SKY_BRIDGES: readonly SkyBridge[] = [
  { id: 'b-zhongzhou-tianqiong', from: 'si-zhongzhou', to: 'si-tianqiong', cost: 20, length: 2400 },
  { id: 'b-zhongzhou-donghai', from: 'si-zhongzhou', to: 'si-donghai', cost: 25, length: 2400 },
  { id: 'b-zhongzhou-xichui', from: 'si-zhongzhou', to: 'si-xichui', cost: 22, length: 2400 },
  { id: 'b-zhongzhou-youxu', from: 'si-zhongzhou', to: 'si-youxu', cost: 28, length: 2400 },
  { id: 'b-tianqiong-beimo', from: 'si-tianqiong', to: 'si-beimo', cost: 30, length: 2400 },
  { id: 'b-tianqiong-donglai', from: 'si-tianqiong', to: 'si-donglai', cost: 26, length: 2400 },
  { id: 'b-beimo-xichui', from: 'si-beimo', to: 'si-xichui', cost: 32, length: 2400 },
  { id: 'b-donglai-donghai', from: 'si-donglai', to: 'si-donghai', cost: 34, length: 2400 },
  { id: 'b-xichui-huoshan', from: 'si-xichui', to: 'si-huoshan', cost: 30, length: 2400 },
  { id: 'b-huoshan-youxu', from: 'si-huoshan', to: 'si-youxu', cost: 24, length: 2400 },
  { id: 'b-youxu-nanjiang', from: 'si-youxu', to: 'si-nanjiang', cost: 27, length: 2400 },
  { id: 'b-donghai-nanjiang', from: 'si-donghai', to: 'si-nanjiang', cost: 35, length: 2400 },
]

const BRIDGE_BY_PAIR = new Map<string, SkyBridge>(
  SKY_BRIDGES.flatMap((b) => [
    [`${b.from}|${b.to}`, b] as const,
    [`${b.to}|${b.from}`, b] as const,
  ]),
)

/** 两岛之间的天桥（无向）；不相邻或 id 非法返回 null */
export function skyBridgeBetween(a: unknown, b: unknown): SkyBridge | null {
  if (!isSkyIslandId(a) || !isSkyIslandId(b) || a === b) return null
  return BRIDGE_BY_PAIR.get(`${a}|${b}`) ?? null
}

/** 一座岛直连的天桥，顺序与 SKY_BRIDGES 一致 */
export function skyBridgesFrom(id: unknown): SkyBridge[] {
  if (!isSkyIslandId(id)) return []
  return SKY_BRIDGES.filter((b) => b.from === id || b.to === id)
}

export interface SkyRoute {
  /** 经过的岛序列，含首尾 */
  islands: SkyIslandId[]
  /** 依次走过的天桥 id */
  bridges: string[]
  /** 体力合计 */
  cost: number
  /** 天桥数 */
  hops: number
}

/** 从 from 到 to 的最低体力路线。Dijkstra，边权是过桥 cost。
 *  固定 SKY_ISLAND_IDS / SKY_BRIDGES 遍历序，平手规则确定，结果可复现。 */
export function skyRoute(from: unknown, to: unknown): SkyRoute | null {
  if (!isSkyIslandId(from) || !isSkyIslandId(to)) return null
  if (from === to) return { islands: [from], bridges: [], cost: 0, hops: 0 }

  const dist = new Map<SkyIslandId, number>([[from, 0]])
  const prevBridge = new Map<SkyIslandId, string>()
  const done = new Set<SkyIslandId>()
  for (let step = 0; step < SKY_ISLAND_IDS.length; step++) {
    let u: SkyIslandId | null = null
    let bestD = Infinity
    for (const n of SKY_ISLAND_IDS) {
      if (done.has(n)) continue
      const d = dist.get(n)
      if (d === undefined || d > bestD) continue
      bestD = d
      u = n
    }
    if (u === null || u === to) break
    done.add(u)
    for (const b of SKY_BRIDGES) {
      const v = b.from === u ? b.to : b.to === u ? b.from : null
      if (v === null || done.has(v)) continue
      const nd = bestD + b.cost
      if (!Number.isFinite(nd)) continue
      const old = dist.get(v)
      if (old === undefined || nd < old) {
        dist.set(v, nd)
        prevBridge.set(v, b.id)
      }
    }
  }
  if (!dist.has(to)) return null

  const bridges: string[] = []
  const islands: SkyIslandId[] = [to]
  let cur: SkyIslandId = to
  while (cur !== from) {
    const bid = prevBridge.get(cur)
    if (!bid) return null
    bridges.push(bid)
    const b = SKY_BRIDGES.find((x) => x.id === bid)!
    cur = b.from === cur ? b.to : b.from
    islands.push(cur)
  }
  bridges.reverse()
  islands.reverse()
  return { islands, bridges, cost: dist.get(to)!, hops: bridges.length }
}

/** 浮岛在世界坐标系里的中心：九域格栅每格一块 MAP_W×MAP_H，中州居中 */
export function skyIslandCenter(id: unknown): { x: number; y: number } | null {
  const i = skyIslandOf(id)
  if (!i) return null
  return {
    x: CENTER_X + (i.col - 1) * MAP_W,
    y: CENTER_Y + (i.row - 1) * MAP_H,
  }
}

/** 集成：一座浮岛在既有世界里的落点、接驳城镇、所在带与出境关隘 */
export interface SkyIslandContext {
  island: SkyIslandId
  provinceName: string
  anchor: { x: number; y: number }
  /** 离锚点最近的既有城镇 id（TOWNS 的真 id） */
  townId: string | null
  /** 锚点所在带，复用 regionAt 的唯一几何判定 */
  band: RegionId | null
  /** 这座域出境的一道关隘（gateNetwork 的真 id） */
  gate: GateId | null
}

export function skyIslandContext(id: unknown): SkyIslandContext | null {
  const i = skyIslandOf(id)
  if (!i) return null
  const anchor = skyIslandCenter(id)!
  return {
    island: i.id,
    provinceName: gateNodeName(i.province),
    anchor,
    townId: nearestTown(anchor.x, anchor.y)?.id ?? null,
    band: regionAt(anchor.x, anchor.y)?.id ?? null,
    gate: adjacentGates(i.province)[0]?.id ?? null,
  }
}

/** 一座天桥；坏 id 返回 null */
export function skyBridgeOf(id: unknown): SkyBridge | null {
  return typeof id === 'string' ? SKY_BRIDGES.find((b) => b.id === id) ?? null : null
}

/** 天桥两端的域若相邻，复用 gateNetwork 的真关隘；坏 id / 不相邻返回 null */
export function skyBridgeGate(id: unknown): Gate | null {
  const b = skyBridgeOf(id)
  if (!b) return null
  const a = skyIslandOf(b.from)
  const z = skyIslandOf(b.to)
  if (!a || !z) return null
  return gateBetween(a.province, z.province)
}

/** 上升气流：从 fromAlt 抬到岛面 altitude，附带一点横向漂移。demo 自创 */
export interface Updraft {
  id: string
  island: SkyIslandId
  fromAlt: number
  toAlt: number
  dx: number
  dy: number
}

export const UPDRAFTS: readonly Updraft[] = SKY_ISLANDS.map((i) => ({
  id: `u-${i.id.slice(3)}`,
  island: i.id,
  fromAlt: i.altitude - 300,
  toAlt: i.altitude,
  dx: 20,
  dy: -10,
}))

/** 这座岛在这个高度有没有气流；坏 id / 非有限 / 负海拔都给 null */
export function updraftFor(id: unknown, alt: number): Updraft | null {
  if (!isSkyIslandId(id) || !Number.isFinite(alt) || alt < 0) return null
  for (const u of UPDRAFTS) {
    if (u.island === id && alt >= u.fromAlt && alt < u.toAlt) return u
  }
  return null
}

/** 乘气流之后的海拔：在气流里抬到岛面；不在则保持原高度，坏输入回退 0 */
export function liftedAltitude(id: unknown, alt: number): number {
  if (!isSkyIslandId(id) || !Number.isFinite(alt) || alt < 0) return 0
  return updraftFor(id, alt)?.toAlt ?? alt
}

/** 世界坐标落在哪座浮岛的岛面上。可选 alt 用来排除「站在岛正下方」的误判 */
export function skyIslandAt(x: number, y: number, alt?: number): SkyIsland | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  if (alt !== undefined && (!Number.isFinite(alt) || alt < 0)) return null
  for (const i of SKY_ISLANDS) {
    const c = skyIslandCenter(i.id)!
    if (Math.hypot(x - c.x, y - c.y) > i.radius) continue
    if (alt !== undefined && Math.abs(alt - i.altitude) > 100) continue
    return i
  }
  return null
}

/** 浮岛的一行标签：岛名 + 高度带 + 海拔。坏 id 给空串 */
export function skyIslandLabel(id: unknown): string {
  const i = skyIslandOf(id)
  if (!i) return ''
  return `${i.name} · ${altitudeBand(i.altitude)?.name ?? ''} · ${i.altitude}米`
}

/** 路线文案：逐岛列名 + 总体力 + 桥数。空路线 / 无路各有明确说法 */
export function skyRouteText(route: SkyRoute | null): string {
  if (!route) return '无路可走'
  if (route.hops === 0) return `已在${skyIslandOf(route.islands[0])?.name ?? ''}`
  const names = route.islands.map((id) => skyIslandOf(id)?.name ?? '').join(' → ')
  return `${names} · ${route.cost} 体力 · ${route.hops} 桥`
}

export interface SkyLegendRow {
  id: SkyIslandId
  name: string
  provinceName: string
  band: string
  altitude: number
  wind: number
  text: string
}

/** 世界地图图例逐行数据。展示名与带都取自既有表，不另抄常量 */
export function skyLegendRows(): SkyLegendRow[] {
  return SKY_ISLANDS.map((i) => ({
    id: i.id,
    name: i.name,
    provinceName: gateNodeName(i.province),
    band: altitudeBand(i.altitude)?.name ?? '',
    altitude: i.altitude,
    wind: i.wind,
    text: `${i.name} · ${i.altitude}米 · ${altitudeBand(i.altitude)?.name ?? ''} · 风${i.wind}`,
  }))
}

/** 天桥的一句话文案：两端岛名 + 体力 + 桥长 */
export function skyBridgeText(id: unknown): string {
  const b = skyBridgeOf(id)
  if (!b) return ''
  return `${skyIslandOf(b.from)?.name ?? ''} → ${skyIslandOf(b.to)?.name ?? ''} · ${b.cost} 体力 · ${b.length} 步`
}
