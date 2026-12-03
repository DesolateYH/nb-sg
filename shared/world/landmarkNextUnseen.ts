/**
 * 下一处未认的地标 —— 从玩家当前位置看，离得最近、还没认过的那一处地标。
 *
 * 为什么要做：landmarkLegend 只按图鉴顺序列出「还差哪几处」，不考虑玩家站在哪里；
 * 玩家在路上最实际的问题是「眼下最近的未认地标在哪个方向、多远」。这里从
 * LANDMARKS 现算，方位口径直接复用 landmarkBearing（当前位置 → 地标）。
 * seen 来自存档，是外部输入，只认真地标 id。纯派生，不进协议、不进存档。
 *
 * ⚠ 文案是 demo 自创。
 */
import { LANDMARKS, landmarkBearing, landmarkPos } from './landmarks'

export interface LandmarkNextUnseen {
  landmarkId: string
  landmarkName: string
  /** 从给定位置看过去的方位（八方 / 此处） */
  bearing: string
  /** 直线距离，整数像素 */
  distance: number
  text: string
}

/** 非有限坐标或全部认过时返回 null */
export function landmarkNextUnseen(
  x: number,
  y: number,
  seen: readonly string[],
): LandmarkNextUnseen | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  const known = new Set(Array.isArray(seen) ? seen : [])
  let best: { id: string; name: string; d: number } | null = null
  for (const l of LANDMARKS) {
    if (known.has(l.id)) continue
    const p = landmarkPos(l)
    const d = Math.hypot(p.x - x, p.y - y)
    if (best === null || d < best.d) best = { id: l.id, name: l.name, d }
  }
  if (best === null) return null
  const distance = Math.round(best.d)
  const bearing = landmarkBearing(best.id, x, y)
  const where = bearing === '此处' ? '就在这里' : `在${bearing}方约 ${distance} px`
  return {
    landmarkId: best.id,
    landmarkName: best.name,
    bearing,
    distance,
    text: `下一处未认的地标：${best.name}，${where}`,
  }
}
