/**
 * 跨域旅行 —— 九域之间的关隘图、最短路与关闭回退地基。
 *
 * 结构全部从九域格栅现算（provinces 的 3×3 row/col 与四邻），不手写邻接表；
 * 关隘的开启轮次由 id 的确定性哈希派生，两端从同一 tick 各算各的，不进协议、
 * 不落存档。走不通时 BFS 自然绕行其它开着的关隘，这就是"关隘关闭回退"。
 *
 * ⚠ 关隘周期（一轮 5 分钟）、过路费、轮换规则全部 demo 自创；官方无跨域旅行。
 */
import { TICK_RATE } from '../constants'
import {
  PROVINCES, provinceNeighbors, provinceOf, type ProvinceId,
} from './provinces'

/** 一轮 300 秒；每 4 轮关一次某批关隘。 */
export const TICKS_PER_GATE_CYCLE = TICK_RATE * 300
export const GATE_PERIOD = 4

export interface TravelEdge {
  a: ProvinceId
  b: ProvinceId
  /** 无向稳定 id */
  id: string
  /** 过路费（demo 自创） */
  fee: number
  /** 关闭相位偏移，保证第 0 轮全开 */
  offset: number
}

/** 无向关隘 id：两端按字典序排，交换参数仍得同一 id；非法域返回 null。 */
export function gateId(a: string, b: string): string | null {
  if (!provinceOf(a) || !provinceOf(b)) return null
  return `gate-${[a, b].sort()[0]}-${[a, b].sort()[1]}`
}

/** 简单字符串哈希，只用于把关隘分到不同关闭相位，追求确定性而非加密强度。 */
function hashId(id: string): number {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (Math.imul(h, 31) + id.charCodeAt(i)) >>> 0
  return h
}

/**
 * 九域格栅的邻接边：每域只取东、南两个方向，避免成对重复。
 * 一格 3×3 共 12 条边，关隘 id / 费用 / 相位都由两端 id 现算。
 */
export function travelGraph(): TravelEdge[] {
  const edges: TravelEdge[] = []
  const index = new Map(PROVINCES.map((p, i) => [p.id, i] as const))
  for (const p of PROVINCES) {
    const n = provinceNeighbors(p.id)
    if (!n) continue
    for (const dir of ['east', 'south'] as const) {
      const q = n[dir]
      if (!q || !provinceOf(q)) continue
      const id = gateId(p.id, q)!
      // 偏移落在 1..GATE_PERIOD-1：第 0 轮 (0+offset)%period 永不为 0，全开。
      const offset = 1 + (hashId(id) % (GATE_PERIOD - 1))
      const fee = 20 + Math.abs((index.get(p.id) ?? 0) - (index.get(q) ?? 0)) * 10
      edges.push({ a: p.id, b: q, id, fee, offset })
    }
  }
  return edges
}

/** 某关隘在某 tick 是否开放；坏 tick 一律关门（fail-closed）。 */
export function gateOpenAt(edge: TravelEdge, tick: number): boolean {
  if (!edge || !Number.isFinite(tick) ||
      Math.abs(tick) > Number.MAX_SAFE_INTEGER) return false
  const raw = Math.floor(tick / TICKS_PER_GATE_CYCLE)
  const cycle = ((raw % 1e9) + 1e9) % 1e9
  return (cycle + edge.offset) % GATE_PERIOD !== 0
}

export interface WorldRoute {
  path: ProvinceId[]
  /** 途经关隘的过路费之和 */
  cost: number
  /** 跳数 = path.length - 1 */
  hops: number
}

/**
 * 从 from 到 to 的最短跳数路径（只走当前开着的关隘）。同跳数时按 travelGraph
 * 的书写顺序取先到者，保证两端确定性。不可达 / 坏 id 返回 null。
 */
export function worldRoute(
  from: string, to: string, tick: number,
): WorldRoute | null {
  if (!provinceOf(from) || !provinceOf(to)) return null
  const start = provinceOf(from)!.id
  const goal = provinceOf(to)!.id
  if (start === goal) return { path: [start], cost: 0, hops: 0 }

  const edges = travelGraph().filter((e) => gateOpenAt(e, tick))
  const adj = new Map<ProvinceId, Array<{ to: ProvinceId; fee: number }>>()
  for (const e of edges) {
    if (!adj.has(e.a)) adj.set(e.a, [])
    if (!adj.has(e.b)) adj.set(e.b, [])
    adj.get(e.a)!.push({ to: e.b, fee: e.fee })
    adj.get(e.b)!.push({ to: e.a, fee: e.fee })
  }
  const prev = new Map<ProvinceId, ProvinceId | null>([[start, null]])
  const cost = new Map<ProvinceId, number>([[start, 0]])
  const queue: ProvinceId[] = [start]
  for (let head = 0; head < queue.length; head++) {
    const at = queue[head]
    if (at === goal) break
    for (const next of adj.get(at) ?? []) {
      if (prev.has(next.to)) continue
      prev.set(next.to, at)
      cost.set(next.to, (cost.get(at) ?? 0) + next.fee)
      queue.push(next.to)
    }
  }
  if (!prev.has(goal)) return null
  const path: ProvinceId[] = []
  for (let cur: ProvinceId | null = goal; cur !== null; cur = prev.get(cur) ?? null) {
    path.unshift(cur)
  }
  return { path, cost: cost.get(goal) ?? 0, hops: path.length - 1 }
}

// ---------- 边界 / 关隘关闭回退 ----------

/** 逐跳列出路径经过的关隘 id；起终点相同或坏路径返回空数组。 */
export function routeGateIds(route: WorldRoute | null | undefined): string[] {
  if (!route || !Array.isArray(route.path)) return []
  const ids: string[] = []
  for (let i = 1; i < route.path.length; i++) {
    const id = gateId(route.path[i - 1], route.path[i])
    if (id) ids.push(id)
  }
  return ids
}

export interface WorldRouteFallback {
  route: WorldRoute
  /** 等了几个轮次才走通；0 表示当前就能走 */
  waitedCycles: number
}

/**
 * 关隘关闭回退：当前 tick 走不通时按轮次向后试，最多试 GATE_PERIOD 轮
 * （相位在此周期内遍历完，仍走不通就是真断连）。坏输入 / 坏 tick 返回 null。
 */
export function worldRouteWithFallback(
  from: string, to: string, tick: number,
): WorldRouteFallback | null {
  if (!provinceOf(from) || !provinceOf(to) || !Number.isFinite(tick)) return null
  for (let i = 0; i < GATE_PERIOD; i++) {
    const at = tick + i * TICKS_PER_GATE_CYCLE
    const route = worldRoute(from, to, at)
    if (route) return { route, waitedCycles: i }
  }
  return null
}
