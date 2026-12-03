/**
 * 驿站找地标提示 —— 站在一座驿站里，告诉玩家离它最近的地标在哪个方向、多远。
 *
 * 为什么要做：地标是「到某处了」的路标，但玩家从驿站出发时并不知道最近的一处在哪。
 * 这里从 LANDMARKS 与 WAYSTATIONS 现算一句提示，方位与距离口径和 landmarkBearing 一致。
 * 纯派生，不进协议、不进存档。
 *
 * ⚠ 提示措辞是 demo 自创。
 */
import { waystationOf } from '../waystation'
import { landmarkBearing, landmarkPos, nearestLandmark } from './landmarks'

export interface PoiLandmarkHint {
  waystationId: string
  landmarkId: string
  landmarkName: string
  /** 八方之一，或「此处」（驿站就立在地标上） */
  bearing: string
  /** 直线距离（px，取整） */
  dist: number
  /** 已排好的一行提示 */
  line: string
}

/** 未知 / 非字符串驿站 id 返回 null */
export function poiLandmarkHint(waystationId: unknown): PoiLandmarkHint | null {
  if (typeof waystationId !== 'string') return null
  const w = waystationOf(waystationId)
  if (!w) return null
  const l = nearestLandmark(w.x, w.y)
  if (!l) return null

  const bearing = landmarkBearing(l.id, w.x, w.y)
  const p = landmarkPos(l)
  const dist = Math.round(Math.hypot(p.x - w.x, p.y - w.y))
  const line = bearing === '此处'
    ? `${w.name}就立在${l.name}上`
    : `${l.name}在${w.name}${bearing}方，约 ${dist}px`
  return { waystationId: w.id, landmarkId: l.id, landmarkName: l.name, bearing, dist, line }
}
