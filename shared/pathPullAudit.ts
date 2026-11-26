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

/** 相邻点不能重复：sim.advance 对近距 waypoint 会直接吃掉，重复点等于空转 */
export function pathNoDuplicates(pulled: readonly Waypoint[] | null | undefined): boolean {
  // 两个 NaN 用 === 比是 false，若不先守有限就会把坏路径判成「没有重复点」
  if (!pathPointsFinite(pulled) || !Array.isArray(pulled)) return false
  for (let i = 1; i < pulled.length; i++) {
    if (samePoint(pulled[i - 1], pulled[i])) return false
  }
  return true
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
