/**
 * string-pull 路径平滑的**不变量审计**（纯数据层）。
 *
 * shared/map.ts 的 stringPull 会把 A* 的格心序列压成少数几个 waypoint。
 * 平滑本身必须守住三条： pulled 是原序列的子序列（只删不造）、首尾仍在
 * （不能把精确落点或起点衔接丢掉）、相邻点不重复（否则 sim.advance 会卡住）。
 * 这里把三条判据做成纯函数，既能在 node 里单测，也能对真实 pathTo 的输出
 * 做回归审计；不改 map.ts 的寻路逻辑，不进协议、不进存档。
 */
import type { Waypoint } from './types'
import {
  BAJUN_EAST, cellCenter, cellOf, pathTo, walkGrid,
  type MapDef,
} from './map'
import { aStar, nearestWalkable, walkable } from './pathfind'

export interface PathPullAudit {
  /** pulled 每个点都能按原顺序在 pts 里找到 */
  subsequence: boolean
  /** 首尾与原序列一致 */
  endpoints: boolean
  /** 没有相邻重复点 */
  noDuplicates: boolean
  /** 两侧路径的点坐标全部有限 */
  finite: boolean
  kept: number
  dropped: number
  /** dropped / max(1, pts.length-1)，0..1 */
  compression: number
  ok: boolean
}

function samePoint(a: Waypoint | null | undefined, b: Waypoint | null | undefined): boolean {
  return !!a && !!b && Number.isFinite(a.x) && Number.isFinite(a.y)
    && Number.isFinite(b.x) && Number.isFinite(b.y) && a.x === b.x && a.y === b.y
}

/**
 * 把 pulled 逐点映回 pts 的下标（严格递增）。任一点找不到或顺序倒退返回 null。
 * 用「最早的等值点」匹配，重复格心也 deterministic。
 */
export function waypointIndices(
  pts: readonly Waypoint[] | null | undefined,
  pulled: readonly Waypoint[] | null | undefined,
): number[] | null {
  if (!Array.isArray(pts) || !Array.isArray(pulled)) return null
  const out: number[] = []
  let from = 0
  for (const p of pulled) {
    let found = -1
    for (let i = from; i < pts.length; i++) {
      if (samePoint(p, pts[i])) { found = i; break }
    }
    if (found < 0) return null
    out.push(found)
    from = found + 1
  }
  return out
}

/** 只删不造：pulled 是 pts 的子序列（空 pulled 也算） */
export function isSubsequencePath(
  pts: readonly Waypoint[] | null | undefined,
  pulled: readonly Waypoint[] | null | undefined,
): boolean {
  return waypointIndices(pts, pulled) !== null
}

/** 首尾保留；空原序列对应空 pulled */
export function pathKeepsEndpoints(
  pts: readonly Waypoint[] | null | undefined,
  pulled: readonly Waypoint[] | null | undefined,
): boolean {
  if (!Array.isArray(pts) || !Array.isArray(pulled)) return false
  if (pts.length === 0) return pulled.length === 0
  if (pulled.length === 0) return false
  return samePoint(pts[0], pulled[0]) && samePoint(pts[pts.length - 1], pulled[pulled.length - 1])
}

/** 两侧路径的点坐标必须全部有限；NaN 不能靠「彼此不相等」蒙混过关 */
export function pathPointsFinite(pts: readonly Waypoint[] | null | undefined): boolean {
  if (!Array.isArray(pts)) return false
  return pts.every((p) => !!p && Number.isFinite(p.x) && Number.isFinite(p.y))
}

/**
 * 末点必须是 goal。stringPull 从真实起点出发、会跳过前面几个格心，
 * 所以真实平滑结果只保证「末点保留」，不保证 pulled[0]===pts[0]。
 */
export function pathKeepsGoal(
  pts: readonly Waypoint[] | null | undefined,
  pulled: readonly Waypoint[] | null | undefined,
): boolean {
  if (!Array.isArray(pts) || !Array.isArray(pulled)
    || pts.length === 0 || pulled.length === 0) return false
  return samePoint(pts[pts.length - 1], pulled[pulled.length - 1])
}

/** 相邻点不能重复：sim.advance 对近距 waypoint 会直接吃掉，重复点等于空转 */
export function pathNoDuplicates(pulled: readonly Waypoint[] | null | undefined): boolean {
  // 两个 NaN 用 === 比是 false，若不先守有限就会把坏路径判成「没有重复点」
  if (!pathPointsFinite(pulled) || !Array.isArray(pulled)) return false
  for (let i = 1; i < pulled.length; i++) {
    if (samePoint(pulled[i - 1], pulled[i])) return false
  }
  return true
}

/**
 * 用既有导出函数重建 pathTo 的 A* 输入序列，配上它平滑后的输出。
 * 只重建真正走过 string-pull 的情况（多格 A*、非直连、起点可走）；
 * 落点/起点在障碍里或视线直连这些短路分支返回 null，不冒充平滑结果。
 * 纯读取，不改 map.ts 的寻路逻辑。
 */
export function pathPullTrace(
  map: MapDef | null | undefined,
  fromX: number, fromY: number, toX: number, toY: number,
): { pts: Waypoint[]; pulled: Waypoint[] } | null {
  if (!map || !Number.isFinite(fromX) || !Number.isFinite(fromY)
    || !Number.isFinite(toX) || !Number.isFinite(toY)) return null
  const pulled = pathTo(map, fromX, fromY, toX, toY)
  const g = walkGrid(map)
  const from = cellOf(fromX, fromY)
  const tx = Math.max(0, Math.min(map.width - 1, toX))
  const ty = Math.max(0, Math.min(map.height - 1, toY))
  let to = cellOf(tx, ty)
  let goal: Waypoint = { x: tx, y: ty }
  if (!walkable(g, to.cx, to.cy)) {
    const n = nearestWalkable(g, to.cx, to.cy)
    if (!n) return null
    to = n
    goal = cellCenter(n)
  }
  if (!walkable(g, from.cx, from.cy)) return null
  if (from.cx === to.cx && from.cy === to.cy) return null
  // 视线直连的短路只吐精确落点，没有平滑过程可审
  if (pulled.length === 1 && samePoint(pulled[0], goal)) return null
  const cells = aStar(g, from.cx, from.cy, to.cx, to.cy)
  if (cells.length === 0) return null
  return {
    pts: [cellCenter(from), ...cells.map(cellCenter), goal],
    pulled,
  }
}

/** 默认地图上的便捷 trace，省去每次传 BAJUN_EAST */
export function defaultPathPullTrace(
  fromX: number, fromY: number, toX: number, toY: number,
): { pts: Waypoint[]; pulled: Waypoint[] } | null {
  return pathPullTrace(BAJUN_EAST, fromX, fromY, toX, toY)
}

/** 把三条判据收成一份可读审计，坏输入退化为全 false 而不是抛错 */
export function auditPathPull(
  pts: readonly Waypoint[] | null | undefined,
  pulled: readonly Waypoint[] | null | undefined,
): PathPullAudit {
  const subsequence = isSubsequencePath(pts, pulled)
  const endpoints = pathKeepsEndpoints(pts, pulled)
  const noDuplicates = pathNoDuplicates(pulled)
  const finite = pathPointsFinite(pts) && pathPointsFinite(pulled)
  const n = Array.isArray(pts) ? pts.length : 0
  const kept = Array.isArray(pulled) ? pulled.length : 0
  const dropped = Math.max(0, n - kept)
  const compression = n > 1 ? Math.min(1, Math.max(0, dropped / (n - 1))) : 0
  return {
    subsequence,
    endpoints,
    noDuplicates,
    finite,
    kept,
    dropped,
    compression,
    ok: subsequence && endpoints && noDuplicates && finite,
  }
}

/** 文案里取安全数，坏读数按 0，绝不把 NaN/undefined 写进玩家看到的字 */
function textNum(n: unknown): number {
  return typeof n === 'number' && Number.isFinite(n) ? n : 0
}

/** 审计结果 → 四行报告：占用/压缩 + 三条判据 */
export function pathPullReportLines(a: PathPullAudit | null | undefined): string[] {
  const kept = textNum(a?.kept)
  const total = kept + textNum(a?.dropped)
  const pct = Math.round(textNum(a?.compression) * 100)
  return [
    `路径平滑：保留 ${kept}/${total} 点，压缩 ${pct}%`,
    `子序列：${a?.subsequence ? '正常' : '异常'}`,
    `首尾：${a?.endpoints ? '保留' : '丢失'}`,
    `相邻点：${a?.noDuplicates ? '不重复' : '重复'}`,
  ]
}

/** 一行摘要；坏审计对象退化为「存在异常」，不产出 NaN 文案 */
export function pathPullSummaryText(a: PathPullAudit | null | undefined): string {
  const kept = textNum(a?.kept)
  const total = kept + textNum(a?.dropped)
  const pct = Math.round(textNum(a?.compression) * 100)
  return `路径平滑 ${kept}/${total} 点，压缩 ${pct}%${a && a.ok ? '，不变量通过' : '，存在异常'}`
}

/** 一条待审的真实路线（默认地图坐标） */
export interface PathPullRoute {
  fromX: number
  fromY: number
  toX: number
  toY: number
}

/** 批量路线审计结果，供启动自检与 falsifier 复用 */
export interface PathPullSuiteAudit {
  routes: number
  traced: number
  allSubsequence: boolean
  allGoal: boolean
  allNoDuplicates: boolean
  allFinite: boolean
  avgCompression: number
  ok: boolean
}

/**
 * 审计一批真实路线：短路/坏坐标不算平滑结果，直接跳过；
 * 其余逐条验证子序列、末点保留、无重复、有限，并给平均压缩率。
 */
export function auditPathPullSuite(
  routes: readonly PathPullRoute[] | null | undefined,
): PathPullSuiteAudit {
  const list = Array.isArray(routes) ? routes : []
  let traced = 0
  let allSubsequence = true
  let allGoal = true
  let allNoDuplicates = true
  let allFinite = true
  let sum = 0
  for (const r of list) {
    if (!r || typeof r !== 'object') continue
    const t = defaultPathPullTrace(r.fromX, r.fromY, r.toX, r.toY)
    if (!t) continue
    traced++
    const a = auditPathPull(t.pts, t.pulled)
    if (!a.subsequence) allSubsequence = false
    if (!pathKeepsGoal(t.pts, t.pulled)) allGoal = false
    if (!a.noDuplicates) allNoDuplicates = false
    if (!a.finite) allFinite = false
    sum += a.compression
  }
  const avgCompression = traced > 0 ? sum / traced : 0
  return {
    routes: list.length,
    traced,
    allSubsequence,
    allGoal,
    allNoDuplicates,
    allFinite,
    avgCompression,
    ok: Number.isFinite(avgCompression) && allSubsequence && allGoal
      && allNoDuplicates && allFinite,
  }
}
