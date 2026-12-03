/**
 * 探索路线 —— 从当前位置出发，把尚未踏勘的驿站按「贪心最近邻」排成一条顺路的线。
 *
 * 为什么要做：nextDiscoveryTarget 只告诉玩家「下一座最近的」，玩家想一口气把剩下的
 * 驿站走完时，需要整条顺序与每段多远。regionStationRoute 只在单带内排序，跨带的
 * 剩余路线没有读数。这里按 WAYSTATIONS 坐标现算，visited 来自存档、只认真驿站 id，
 * 不进协议、不进存档。
 *
 * ⚠ 「贪心最近邻」只是 demo 口径，不是最短路线；段长按整数像素取整。
 */
import { WAYSTATIONS } from '../waystation'

export interface ExploreRouteStep {
  order: number
  stationId: string
  stationName: string
  /** 从上一站（或起点）到这一站的直线距离，整数像素 */
  legPx: number
  text: string
}

export interface ExploreRoute {
  steps: ExploreRouteStep[]
  totalPx: number
}

export function exploreRoute(
  x: number,
  y: number,
  visited: readonly string[],
): ExploreRoute {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return { steps: [], totalPx: 0 }
  const seen = Array.isArray(visited) ? new Set(visited) : new Set<string>()
  const remain = WAYSTATIONS.filter((w) => !seen.has(w.id))

  const steps: ExploreRouteStep[] = []
  let cx = x
  let cy = y
  let totalPx = 0
  while (remain.length > 0) {
    let bi = 0
    let bestD = Infinity
    for (let i = 0; i < remain.length; i++) {
      const d = Math.hypot(remain[i].x - cx, remain[i].y - cy)
      if (d < bestD) { bestD = d; bi = i }
    }
    const w = remain.splice(bi, 1)[0]
    const legPx = Math.round(bestD)
    totalPx += legPx
    steps.push({
      order: steps.length + 1,
      stationId: w.id,
      stationName: w.name,
      legPx,
      text: `第 ${steps.length + 1} 站：${w.name}，约 ${legPx} px`,
    })
    cx = w.x
    cy = w.y
  }
  return { steps, totalPx }
}
