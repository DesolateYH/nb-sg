/**
 * 行路建议：最近驿站距离与是否更该用回城符。复用 WAYSTATIONS 坐标。
 * ⚠ 1500px 阈值 demo 自创。
 */
import { WAYSTATIONS } from '../waystation'

export interface TravelChoice { nearest: string; dist: number; scrollBetter: boolean }

const FAR: TravelChoice = { nearest: '', dist: 0, scrollBetter: false }

export function travelChoice(x: unknown, y: unknown): TravelChoice {
  if (typeof x !== 'number' || !Number.isFinite(x) || typeof y !== 'number' || !Number.isFinite(y)) {
    return { ...FAR }
  }
  let bestD = Infinity, bestId = ''
  for (const w of WAYSTATIONS) {
    const dx = w.x - x, dy = w.y - y
    if (!Number.isFinite(dx) || !Number.isFinite(dy)) continue
    const d = Math.hypot(dx, dy)
    // 极端大坐标下 hypot 会溢出成 Infinity；跳过坏候选，别把它当最近站。
    if (!Number.isFinite(d)) continue
    if (d < bestD) { bestD = d; bestId = w.id }
  }
  if (!Number.isFinite(bestD)) return { ...FAR }
  return { nearest: bestId, dist: Math.round(bestD), scrollBetter: bestD > 1500 }
}
