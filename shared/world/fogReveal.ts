/**
 * 探索迷雾 —— 把存档里的 visited（踏勘过的驿站）变成一张可见性地图与前沿列表。
 *
 * 纯派生：驿站坐标与时点全部来自 WAYSTATIONS（静态）与 visited（外部输入），
 * 不进协议、不进存档。visited 可能是 null / 字符串 / 混入未知 id 与重复项，
 * 只认真驿站 id，坏输入按空集合处理（home 仍然可见）。
 *
 * ⚠ FOG_RADIUS / FRONTIER_DIST 与文案都是 demo 自创（官方无迷雾系统）。
 */
import { HOME_STATION, WAYSTATIONS, type Waystation, type WaystationId } from '../waystation'
import { REGIONS, regionAt, type RegionId } from './regions'

/** 踏勘点亮的光照半径；离驿站 2 倍半径外完全黑暗。demo 自创。 */
export const FOG_RADIUS = 420
/** 两座驿站相距多近算「前沿」；取 1800 让四座溪谷驿都挨着中心村。demo 自创。 */
export const FRONTIER_DIST = 1800

const REAL = new Set<string>(WAYSTATIONS.map((w) => w.id))

/** 收窄 visited：非数组按空，未知 id / 重复项忽略。 */
function cleanVisited(visited: unknown): Set<string> {
  const out = new Set<string>()
  out.add(HOME_STATION)
  if (Array.isArray(visited)) {
    for (const id of visited) {
      if (typeof id === 'string' && REAL.has(id)) out.add(id)
    }
  }
  return out
}

/** 每座驿站的可见性；home 恒可见。返回新对象，调用方改不动内部表。 */
export function fogMask(visited: readonly string[]): Record<WaystationId, boolean> {
  const seen = cleanVisited(visited)
  const out = {} as Record<WaystationId, boolean>
  for (const w of WAYSTATIONS) out[w.id] = seen.has(w.id)
  return out
}

export interface FogCoverage {
  revealed: number
  total: number
  remain: number
  ratio: number
  text: string
}

/** 覆盖率；分子分母都来自真驿站集合，坏输入只亮 home。 */
export function fogCoverage(visited: readonly string[]): FogCoverage {
  const seen = cleanVisited(visited)
  const revealed = seen.size
  const total = WAYSTATIONS.length
  return {
    revealed,
    total,
    remain: Math.max(0, total - revealed),
    ratio: total > 0 ? Math.min(1, revealed / total) : 0,
    text: `${revealed} / ${total}`,
  }
}

const dist = (a: Waystation, b: Waystation): number => Math.hypot(a.x - b.x, a.y - b.y)

/** 前沿：未踏勘、且离任一已踏勘驿站在 FRONTIER_DIST 内；按距离升序。 */
export function fogFrontier(visited: readonly string[]): Waystation[] {
  const seen = cleanVisited(visited)
  const lit = WAYSTATIONS.filter((w) => seen.has(w.id))
  const out: Array<{ w: Waystation; d: number }> = []
  for (const w of WAYSTATIONS) {
    if (seen.has(w.id)) continue
    let nearest = Infinity
    for (const l of lit) nearest = Math.min(nearest, dist(w, l))
    if (nearest <= FRONTIER_DIST) out.push({ w, d: nearest })
  }
  out.sort((a, b) => a.d - b.d || (a.w.id < b.w.id ? -1 : 1))
  return out.map((e) => ({ ...e.w }))
}

/** 某坐标的迷雾光照半径；离最近踏勘点越远越暗，坏坐标回 0。 */
export function fogClearingAt(x: number, y: number, visited: readonly string[]): number {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return 0
  const seen = cleanVisited(visited)
  let nearest = Infinity
  for (const w of WAYSTATIONS) {
    if (!seen.has(w.id)) continue
    nearest = Math.min(nearest, Math.hypot(w.x - x, w.y - y))
  }
  if (!Number.isFinite(nearest) || nearest >= FOG_RADIUS * 2) return 0
  return FOG_RADIUS * (1 - nearest / (FOG_RADIUS * 2))
}

/**
 * 可见性判定：光照半径必须严格大于 0，且不小于阈值。
 * 坏坐标 / 坏阈值（非有限、负数）一律不可见，不让 NaN 混进判定。
 */
export function fogVisibleAt(
  x: number, y: number, visited: readonly string[], threshold = 1,
): boolean {
  if (!Number.isFinite(threshold) || threshold < 0) return false
  const clearing = fogClearingAt(x, y, visited)
  return clearing > 0 && clearing >= threshold
}

export interface FogRegionStatus {
  lit: number
  total: number
  revealed: boolean
}

/** 每带点亮了几座驿站、是否算发现：驿站归属用 regionAt，与地图判定同源。 */
export function fogRegionStatus(visited: readonly string[]): Record<RegionId, FogRegionStatus> {
  const mask = fogMask(visited)
  const out = {} as Record<RegionId, FogRegionStatus>
  for (const r of REGIONS) out[r.id] = { lit: 0, total: 0, revealed: false }
  for (const w of WAYSTATIONS) {
    const region = regionAt(w.x, w.y)
    if (!region) continue
    const s = out[region.id]
    s.total++
    if (mask[w.id]) s.lit++
  }
  for (const r of REGIONS) out[r.id].revealed = out[r.id].lit > 0
  return out
}

/** 最该去点亮的下一座驿站：前沿里离已踏勘网络最近的一个；全亮了返回 null。 */
export function fogNextTarget(visited: readonly string[]): Waystation | null {
  return fogFrontier(visited)[0] ?? null
}

export type FogStatusDecision = 'done' | 'next' | 'unknown'

/** 完成判定只认覆盖率；前沿为空但没探完是 unknown，不谎报完成。 */
export function fogStatusDecision(
  revealed: number, total: number, hasNext: boolean,
): FogStatusDecision {
  if (!Number.isFinite(revealed) || !Number.isFinite(total)
    || revealed < 0 || total < 0 || revealed > total) return 'unknown'
  if (revealed >= total) return 'done'
  return hasNext ? 'next' : 'unknown'
}

/** 一行状态：覆盖率 + 下一站 / 完成 / 前沿未明。 */
export function fogStatusLine(visited: readonly string[]): string {
  const coverage = fogCoverage(visited)
  const next = fogNextTarget(visited)
  const decision = fogStatusDecision(coverage.revealed, coverage.total, next !== null)
  if (decision === 'done') return `迷雾 ${coverage.text} · 已全部踏勘`
  if (decision === 'next' && next) return `迷雾 ${coverage.text} · 下一站 ${next.name}`
  return `迷雾 ${coverage.text} · 前沿未明`
}

/** 逐带图例：顺序与 REGIONS 一致，坏输入也给出四带完整行。 */
export function fogMapLegend(visited: readonly string[]): string[] {
  const status = fogRegionStatus(visited)
  return REGIONS.map((r) => `${r.name} ${status[r.id].lit}/${status[r.id].total}`)
}

/** 每座驿站的迷雾图例文案；数量恒等于 WAYSTATIONS，坏输入也不缺行。 */
export function fogReveals(visited: readonly string[]): string[] {
  const mask = fogMask(visited)
  const frontier = new Set(fogFrontier(visited).map((w) => w.id))
  return WAYSTATIONS.map((w) => {
    if (mask[w.id]) return `${w.name} · 已踏勘`
    if (frontier.has(w.id)) return `${w.name} · 前沿`
    return `${w.name} · 迷雾中`
  })
}
