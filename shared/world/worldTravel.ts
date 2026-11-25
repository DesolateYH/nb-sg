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
import { walkSeconds } from '../travel'
import { clockAtPosition, formatClockHour } from './worldClock'
import {
  PROVINCES, PROVINCE_SIZE, provinceNeighbors, provinceOf, worldPosOf,
  type ProvinceId,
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

// ---------- 与既有数据的集成 ----------

/** 跨域步速：沿用旧图剑侍的 220px/s，不另造一套速度表。 */
export const TRAVEL_SPEED = 220

function provinceCenter(id: ProvinceId): { x: number; y: number } | null {
  return worldPosOf(id, PROVINCE_SIZE / 2, PROVINCE_SIZE / 2)
}

/** 关隘锚点取两域中心的中点；坏 edge 返回 null。 */
export function gateCenter(edge: TravelEdge): { x: number; y: number } | null {
  if (!edge) return null
  const a = provinceCenter(edge.a)
  const b = provinceCenter(edge.b)
  if (!a || !b) return null
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
}

/** 关隘处本地钟点文案，复用 worldClock 的域时差与晨昏表。 */
export function gateClockText(edge: TravelEdge, tick: number): string {
  const c = gateCenter(edge)
  if (!c) return ''
  const clock = clockAtPosition(c.x, c.y, tick)
  return `${formatClockHour(clock.localHour)} ${clock.phase.name}`
}

export interface TravelLeg {
  from: ProvinceId
  to: ProvinceId
  gateId: string
  fee: number
  dist: number
  seconds: number
}

/**
 * 路径逐跳：关隘 id / 过路费从 travelGraph 现取，距离取两域中心间距，
 * 秒数复用既有 walkSeconds —— 不在跨域层另算一套移动时间。
 */
export function travelLegs(route: WorldRoute | null | undefined): TravelLeg[] {
  if (!route || !Array.isArray(route.path)) return []
  const edges = travelGraph()
  const legs: TravelLeg[] = []
  for (let i = 1; i < route.path.length; i++) {
    const from = route.path[i - 1]
    const to = route.path[i]
    const id = gateId(from, to) ?? ''
    const edge = edges.find((e) => e.id === id)
    const a = provinceCenter(from)
    const b = provinceCenter(to)
    const dist = a && b ? Math.hypot(b.x - a.x, b.y - a.y) : 0
    legs.push({
      from, to, gateId: id,
      fee: edge?.fee ?? 0,
      dist,
      seconds: walkSeconds(dist, TRAVEL_SPEED),
    })
  }
  return legs
}

export interface TravelQuote {
  path: ProvinceId[]
  fee: number
  seconds: number
  gates: string[]
  waitedCycles: number
}

/** 一整趟 travel 的费用/耗时/关隘清单，全部从路径现算。 */
export function travelQuote(
  from: string, to: string, tick: number,
): TravelQuote | null {
  const fallback = worldRouteWithFallback(from, to, tick)
  if (!fallback) return null
  const legs = travelLegs(fallback.route)
  return {
    path: fallback.route.path,
    fee: legs.reduce((sum, l) => sum + l.fee, 0),
    seconds: legs.reduce((sum, l) => sum + l.seconds, 0),
    gates: legs.map((l) => l.gateId),
    waitedCycles: fallback.waitedCycles,
  }
}

// ---------- 派生 / 呈现 ----------

export interface TravelRouteRow {
  name: string
  value: string
  tone: 'good' | 'warn' | 'muted'
}

/** 行程概览五行：域名路线、关隘数、过路费、耗时、等待轮次。 */
export function travelRouteRows(
  quote: TravelQuote | null | undefined,
): TravelRouteRow[] {
  if (!quote) return []
  const names = quote.path.map((id) => provinceOf(id)?.name ?? id).join(' → ')
  return [
    { name: '路线', value: names, tone: 'good' },
    { name: '关隘', value: `${quote.gates.length} 道`, tone: 'good' },
    { name: '过路费', value: `${quote.fee} 五铢`, tone: 'warn' },
    { name: '耗时', value: `${quote.seconds.toFixed(1)}s`, tone: 'good' },
    { name: '等待', value: quote.waitedCycles > 0
      ? `${quote.waitedCycles} 轮` : '即行',
    tone: quote.waitedCycles > 0 ? 'warn' : 'muted' },
  ]
}

/** 一行行程文案。 */
export function travelRouteText(quote: TravelQuote | null | undefined): string {
  return travelRouteRows(quote).map((r) => `${r.name} ${r.value}`).join(' · ')
}

export interface GateLegendRow {
  id: string
  a: ProvinceId
  b: ProvinceId
  fee: number
  offset: number
}

/** 关隘图例：十二道关隘的费用与关闭相位，全从 travelGraph 派生。 */
export function travelGateLegendRows(): GateLegendRow[] {
  return travelGraph().map((e) => ({
    id: e.id, a: e.a, b: e.b, fee: e.fee, offset: e.offset,
  }))
}

// ---------- 不变量审计 ----------

export interface WorldTravelAudit {
  ok: boolean
  samples: number
  mismatch: string[]
}

/** 固定种子 LCG：审计可复现，调用顺序不影响结果。 */
function auditRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

/**
 * 对跨域旅行层做确定性一致性抽查：静态表（12 道关隘、无向 id、第 0 轮全开、
 * 费用/相位有界）每次都查；随机样本检查路径端点/跳数、逐跳读数、报价与路径同源、
 * 五行文案与报价一致、同输入两次派生完全相同。samples 非整数 / 负数按 0，上限 1000。
 */
export function worldTravelAudit(samples = 200): WorldTravelAudit {
  const total = Number.isInteger(samples) ? Math.max(0, Math.min(1000, samples)) : 0
  const mismatch: string[] = []

  const graph = travelGraph()
  if (graph.length !== 12) mismatch.push('graph length')
  if (new Set(graph.map((e) => e.id)).size !== graph.length) mismatch.push('graph dup')
  for (const e of graph) {
    if (!gateOpenAt(e, 0)) mismatch.push(`gate ${e.id} cycle0`)
    if (gateId(e.a, e.b) !== gateId(e.b, e.a)) mismatch.push(`gateId ${e.id}`)
    if (e.fee <= 0 || e.offset <= 0 || e.offset >= GATE_PERIOD) {
      mismatch.push(`gate fields ${e.id}`)
    }
  }
  if (travelGateLegendRows().length !== graph.length) mismatch.push('legend length')

  const rand = auditRng(0x77ab1e1)
  for (let k = 0; k < total; k++) {
    const a = PROVINCES[Math.floor(rand() * PROVINCES.length)].id
    const b = PROVINCES[Math.floor(rand() * PROVINCES.length)].id
    const tick = Math.floor(rand() * 8) * TICKS_PER_GATE_CYCLE +
      Math.floor(rand() * TICKS_PER_GATE_CYCLE)
    const route = worldRoute(a, b, tick)
    if (!route) {
      if (!worldRouteWithFallback(a, b, tick)) mismatch.push(`sample ${k}: unreachable`)
      continue
    }
    if (route.path[0] !== a || route.path[route.path.length - 1] !== b) {
      mismatch.push(`sample ${k}: endpoints`)
    }
    if (route.hops !== route.path.length - 1) mismatch.push(`sample ${k}: hops`)
    const gates = routeGateIds(route)
    const legs = travelLegs(route)
    if (gates.length !== route.hops || legs.length !== route.hops) {
      mismatch.push(`sample ${k}: leg count`)
    }
    if (legs.some((l) => l.fee <= 0 || l.seconds < 0 || !Number.isFinite(l.dist))) {
      mismatch.push(`sample ${k}: leg fields`)
    }
    const quote = travelQuote(a, b, tick)
    if (!quote) {
      mismatch.push(`sample ${k}: null quote`)
      continue
    }
    const seconds = legs.reduce((sum, l) => sum + l.seconds, 0)
    if (quote.fee !== route.cost || quote.seconds !== seconds ||
        quote.gates.length !== gates.length) {
      mismatch.push(`sample ${k}: quote drift`)
    }
    const rows = travelRouteRows(quote)
    const text = travelRouteText(quote)
    if (rows.length !== 5 ||
        !rows.every((r) => text.includes(`${r.name} ${r.value}`))) {
      mismatch.push(`sample ${k}: presentation drift`)
    }
    if (JSON.stringify(worldRoute(a, b, tick)) !== JSON.stringify(route) ||
        JSON.stringify(travelQuote(a, b, tick)) !== JSON.stringify(quote)) {
      mismatch.push(`sample ${k}: non-deterministic`)
    }
  }

  return { ok: mismatch.length === 0, samples: total, mismatch }
}
