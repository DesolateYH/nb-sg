/**
 * 群岛与海路 —— 东海域内的岛屿、港口、可通航的海路线段。
 *
 * 九域大世界里东海（3×3 格栅的 col=2,row=1）是一片海：陆路到此为止，
 * 岛与岛之间靠港口发车。本模块交付纯数据布局与查询：岛表、港表、海路表、
 * 按 id 查询、最近港口、以及两港之间是否有直连海路。跳岛最短路在 R2 补上。
 *
 * 坐标一律是**东海域内局部坐标**（0..PROVINCE_SIZE），与 `localToWorld`
 * 配合即可换到大世界；本模块不碰协议、不碰存档。
 */
import { MAP_W } from '../constants'
import {
  localToWorld, worldToLocal, type Point, type ProvinceIndex,
} from './borderSegments'

/** 本模块所有坐标的合法域：与单域边长同为旧图 9600 */
export const PROVINCE_SIZE = MAP_W

/** 岛的判定半径：点到岛心多近算「站在岛上」 */
export const ISLAND_RADIUS = 400

function inDomain(x: number, y: number): boolean {
  return Number.isFinite(x) && Number.isFinite(y)
    && x >= 0 && x < PROVINCE_SIZE && y >= 0 && y < PROVINCE_SIZE
}

export interface Island {
  id: string
  name: string
  /** 所属群岛。同一群岛的岛共享一段方言与旗色（展示层在 R4 用） */
  group: string
  x: number
  y: number
}

export interface PortNode {
  id: string
  islandId: string
  name: string
  x: number
  y: number
}

export interface SeaLane {
  id: string
  from: string
  to: string
  /** 航程。由两港坐标算出，不另手填一套数 */
  distance: number
  /** 匪患/风浪等级 0..3，展示与跳岛代价共用 */
  danger: number
}

/** 东海三片群岛，共六岛。坐标是域内局部坐标 */
export const ISLANDS: readonly Island[] = [
  { id: 'q1', name: '青屿', group: 'qingyu', x: 2000, y: 3000 },
  { id: 'q2', name: '赤屿', group: 'qingyu', x: 3200, y: 2600 },
  { id: 'q3', name: '白沙屿', group: 'qingyu', x: 2600, y: 4200 },
  { id: 'c1', name: '沧澜岛', group: 'canglan', x: 6000, y: 5000 },
  { id: 'c2', name: '玄龟岛', group: 'canglan', x: 7200, y: 6200 },
  { id: 'l1', name: '流萤屿', group: 'liuying', x: 4800, y: 7800 },
] as const

/** 每岛一港；港口 id 与岛 id 一一对应 */
export const PORTS: readonly PortNode[] = ISLANDS.map((i) => ({
  id: `p-${i.id}`,
  islandId: i.id,
  name: `${i.name}港`,
  x: i.x + 100,
  y: i.y + 50,
}))

const ISLAND_BY_ID = new Map<string, Island>(ISLANDS.map((i) => [i.id, i]))
const PORT_BY_ID = new Map<string, PortNode>(PORTS.map((p) => [p.id, p]))

function lane(from: string, to: string, danger: number): SeaLane {
  const a = PORT_BY_ID.get(from)!
  const b = PORT_BY_ID.get(to)!
  return {
    id: `${from}~${to}`,
    from,
    to,
    distance: Math.round(Math.hypot(a.x - b.x, a.y - b.y)),
    danger,
  }
}

/** 八条双向海路：三片群岛内部互通，青屿—沧澜—流萤串成一条主航线 */
export const SEA_LANES: readonly SeaLane[] = [
  lane('p-q1', 'p-q2', 0),
  lane('p-q1', 'p-q3', 0),
  lane('p-q2', 'p-q3', 1),
  lane('p-q3', 'p-l1', 2),
  lane('p-q3', 'p-c1', 1),
  lane('p-c1', 'p-c2', 1),
  lane('p-c1', 'p-l1', 2),
  lane('p-c2', 'p-l1', 3),
] as const

const BY_ID = new Map<string, SeaLane>(SEA_LANES.map((l) => [l.id, l]))

/** 按 id 查询。非字符串 / 原型链键 / 未知 id 返回 null */
export function islandOf(id: string): Island | null {
  if (typeof id !== 'string') return null
  return ISLAND_BY_ID.get(id) ?? null
}

export function portOf(id: string): PortNode | null {
  if (typeof id !== 'string') return null
  return PORT_BY_ID.get(id) ?? null
}

export function seaLaneOf(id: string): SeaLane | null {
  if (typeof id !== 'string') return null
  return BY_ID.get(id) ?? null
}

/** 两港之间的直连海路，无向；同港、坏 id 返回 null */
export function laneBetween(a: string, b: string): SeaLane | null {
  if (typeof a !== 'string' || typeof b !== 'string' || a === b) return null
  const direct = BY_ID.get(`${a}~${b}`)
  if (direct) return direct
  const reverse = BY_ID.get(`${b}~${a}`)
  return reverse ?? null
}

/**
 * 离 (x,y) 最近的港口；坐标必须落在东海域内，域外/非有限返回 null。
 * 距离相同取表序靠前者。
 */
export function nearestPort(x: number, y: number): PortNode | null {
  if (!inDomain(x, y)) return null
  let best: PortNode | null = null
  let bestD = Infinity
  for (const p of PORTS) {
    const d = Math.hypot(x - p.x, y - p.y)
    if (d < bestD) {
      best = p
      bestD = d
    }
  }
  return best
}

/**
 * 点落在哪座岛上：域内且在岛判定半径内则返回最近者，否则 null。
 * 半径可被调小做精确判定；非有限半径一律返回 null。
 */
export function islandAt(x: number, y: number, radius = ISLAND_RADIUS): Island | null {
  if (!inDomain(x, y) || !Number.isFinite(radius) || radius < 0) return null
  let best: Island | null = null
  let bestD = radius
  for (const i of ISLANDS) {
    const d = Math.hypot(x - i.x, y - i.y)
    if (d <= bestD) {
      best = i
      bestD = d
    }
  }
  return best
}

/** 群岛所在的域：3×3 格栅的中排右列，即东海 */
export const EAST_SEA_INDEX: ProvinceIndex = { col: 2, row: 1 }

/** 岛/港的局部坐标 → 全域坐标，走 borderSegments 的同一套换算 */
export function islandWorld(i: Island): Point | null {
  if (!i) return null
  return localToWorld(EAST_SEA_INDEX, i.x, i.y)
}

export function portWorld(p: PortNode): Point | null {
  if (!p) return null
  return localToWorld(EAST_SEA_INDEX, p.x, p.y)
}

/** 全域坐标转东海局部坐标；不在东海（含坏输入）返回 null */
function eastSeaLocal(x: number, y: number): Point | null {
  const local = worldToLocal(x, y)
  if (!local || local.province !== '东海') return null
  return { x: local.x, y: local.y }
}

/** 全域坐标查岛；中州等别的域不会误命中海里的岛 */
export function islandAtWorld(x: number, y: number): Island | null {
  const local = eastSeaLocal(x, y)
  return local ? islandAt(local.x, local.y) : null
}

/** 全域坐标查最近港，连港口的全域坐标一起返回 */
export function nearestPortWorld(x: number, y: number): { port: PortNode; world: Point } | null {
  const local = eastSeaLocal(x, y)
  if (!local) return null
  const port = nearestPort(local.x, local.y)
  if (!port) return null
  const world = localToWorld(EAST_SEA_INDEX, port.x, port.y)
  return world ? { port, world } : null
}
