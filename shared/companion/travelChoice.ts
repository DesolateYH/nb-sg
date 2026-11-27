/**
 * 行路建议：最近驿站距离与是否更该用回城符。复用 WAYSTATIONS 坐标。
 * ⚠ 1500px 阈值 demo 自创。
 */
import { WAYSTATIONS } from '../waystation'

export interface TravelChoice { nearest: string; dist: number; scrollBetter: boolean }

export function travelChoice(x: unknown, y: unknown): TravelChoice {
  if (typeof x !== 'number' || !Number.isFinite(x) || typeof y !== 'number' || !Number.isFinite(y)) {
    return { nearest: '', dist: 0, scrollBetter: false }
  }
  let bestD = Infinity, bestId = ''
  for (const w of WAYSTATIONS) {
    const d = Math.hypot(w.x - x, w.y - y)
    if (d < bestD) { bestD = d; bestId = w.id }
  }
  return { nearest: bestId, dist: Math.round(bestD), scrollBetter: bestD > 1500 }
}
