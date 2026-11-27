/**
 * 采集路线：按离给定坐标的直线距离排序采集点。复用 GATHER_NODES。
 */
import { GATHER_NODES } from '../gather'

export interface GatherRouteRow { id: string; item: string; dist: number }

export function gatherRoute(x: unknown, y: unknown, limit: unknown): GatherRouteRow[] {
  if (!Number.isSafeInteger(limit) || (limit as number) <= 0) return []
  const px = typeof x === 'number' && Number.isFinite(x) ? x : 4800
  const py = typeof y === 'number' && Number.isFinite(y) ? y : 4800
  const rows = GATHER_NODES.map((n) => ({ id: n.id, item: n.item, dist: Math.round(Math.hypot(n.x - px, n.y - py)) }))
  rows.sort((a, b) => a.dist - b.dist || a.id.localeCompare(b.id))
  return rows.slice(0, Math.min(20, limit as number))
}

export function gatherRouteText(x: unknown, y: unknown, limit: unknown): string {
  const rows = gatherRoute(x, y, limit)
  return rows.length ? `最近可采：${rows[0].item}（${rows[0].dist}px）` : ''
}
