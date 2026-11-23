/**
 * 探索进度 —— 把存档里的「踏勘过的驿站」变成玩家读得到的进度数字。
 *
 * 纯派生：判据全部来自 WAYSTATIONS（静态）与 visited（存档），不进协议、不进存档。
 * visited 是外部输入，可能是 null / 字符串 / 混进未知 id 与重复项 —— 按真驿站集合
 * 过滤去重，绝不让损坏存档把进度算成 12/9 或抛错。
 */
import { WAYSTATIONS } from '../waystation'
import { REGIONS, regionAt, type RegionId } from './regions'
import { townOf, type Town } from './towns'

export interface ExplorationProgress {
  visited: number
  total: number
  remain: number
  ratio: number
  text: string
}

export function explorationProgress(visited: readonly string[]): ExplorationProgress {
  // string 集合：visited 是外部输入（string[]），这里只用来判「是不是真 id」
  const real = new Set<string>(WAYSTATIONS.map((w) => w.id))
  const seen = new Set<string>()
  if (Array.isArray(visited)) {
    for (const v of visited) {
      if (typeof v === 'string' && real.has(v)) seen.add(v)
    }
  }
  const visitedN = seen.size
  const total = WAYSTATIONS.length
  return {
    visited: visitedN,
    total,
    remain: Math.max(0, total - visitedN),
    ratio: total > 0 ? Math.max(0, Math.min(1, visitedN / total)) : 0,
    text: `${visitedN} / ${total}`,
  }
}

/**
 * 每带是否已经踏勘过：只要踏勘过该带的任一座驿站，这一带就算发现。
 * 驿站的带用 regionAt（与地图判定同源）现算，不另存状态。visited 来自存档是外部输入，
 * 只认真驿站 id；未知/重复 id 忽略，非数组按空处理（全 false）。
 */
export function regionDiscovery(visited: readonly string[]): Record<RegionId, boolean> {
  const out = {} as Record<RegionId, boolean>
  for (const r of REGIONS) out[r.id] = false
  if (!Array.isArray(visited)) return out
  const real = new Set<string>(WAYSTATIONS.map((w) => w.id))
  for (const id of visited) {
    if (typeof id !== 'string' || !real.has(id)) continue
    const w = WAYSTATIONS.find((w) => w.id === id)
    if (!w) continue
    const band = regionAt(w.x, w.y)?.id
    if (band) out[band] = true
  }
  return out
}

/**
 * 下一处该去踏勘的驿站：离当前位置最近、且尚未踏勘过的那座，返回对应的 Town 真对象。
 * visited 来自存档，只认真 id；全踏勘完 / 非有限坐标返回 null。
 * 与 waystation.nearestUnvisitedWaystation 同判据，但这里返回城镇对象，供探索引导 UI 用。
 */
export function nextDiscoveryTarget(
  x: number, y: number, visited: readonly string[],
): Town | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  const seen = new Set<string>(
    Array.isArray(visited) ? visited.filter((v): v is string => typeof v === 'string') : [],
  )
  let best: Town | null = null
  let bestD = Infinity
  for (const w of WAYSTATIONS) {
    if (seen.has(w.id)) continue
    const dx = x - w.x
    const dy = y - w.y
    // 欧氏距离不小于任一轴绝对差：一轴已拉开到 bestD 之外就不可能更近，
    // 省下开方。观察点坐标已守成有限，驿站坐标是静态的。
    if (Math.abs(dx) >= bestD || Math.abs(dy) >= bestD) continue
    const d = Math.hypot(dx, dy)
    if (!Number.isFinite(d) || d >= bestD) continue
    bestD = d
    best = townOf(w.id)
  }
  return best
}

/**
 * 探索称号：按踏勘进度分档，给一个称号、档位序号与「下一档还差多少」。
 * ⚠ 称号文字是 demo 自创。进度由 explorationProgress 算，坏存档按 0 档。
 */
const RANKS = [
  { min: 0, title: '初来乍到' },
  { min: 2, title: '略识路径' },
  { min: 4, title: '走遍溪流' },
  { min: 6, title: '踏破古迹' },
  { min: 9, title: '巴郡通' },
]

export function explorationRank(visited: readonly string[]): {
  title: string
  tier: number
  next: string
} {
  const p = explorationProgress(visited)
  let idx = 0
  for (let i = 0; i < RANKS.length; i++) {
    if (p.visited >= RANKS[i].min) idx = i
  }
  const nextRank = RANKS[idx + 1]
  return {
    title: RANKS[idx].title,
    tier: idx,
    next: nextRank ? `再踏勘 ${nextRank.min - p.visited} 座可得「${nextRank.title}」` : '',
  }
}
