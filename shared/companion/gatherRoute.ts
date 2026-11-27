/**
 * 采集路线：按离给定坐标的直线距离排序采集点。复用 GATHER_NODES。
 */
import { GATHER_NODES } from '../gather'

export interface GatherRouteRow { id: string; item: string; dist: number }

export function gatherRoute(x: unknown, y: unknown, limit: unknown): GatherRouteRow[] {
  if (!Number.isSafeInteger(limit) || (limit as number) <= 0) return []
  const px = typeof x === 'number' && Number.isFinite(x) ? x : 4800
  const py = typeof y === 'number' && Number.isFinite(y) ? y : 4800
  const rows: GatherRouteRow[] = []
  for (const n of GATHER_NODES) {
    const dx = n.x - px, dy = n.y - py
    if (!Number.isFinite(dx) || !Number.isFinite(dy)) continue
    const d = Math.hypot(dx, dy)
    // 极端大坐标下 hypot 溢出成 Infinity，跳过该点而不是把 Infinity 当距离。
    if (!Number.isFinite(d)) continue
    rows.push({ id: n.id, item: n.item, dist: Math.round(d) })
  }
  rows.sort((a, b) => a.dist - b.dist || a.id.localeCompare(b.id))
  return rows.slice(0, Math.min(20, limit as number))
}

export function gatherRouteText(x: unknown, y: unknown, limit: unknown): string {
  const rows = gatherRoute(x, y, limit)
  return rows.length ? `最近可采：${rows[0].item}（${rows[0].dist}px）` : ''
}
