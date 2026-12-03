/**
 * 地标通达 —— 站在一处地标前，告诉玩家离它最近的驿站是哪座、隔多远、站在驿站里往哪边走。
 *
 * 为什么要做：poiLandmarkHint 是「从驿站看最近的地标」；反过来，玩家找到一处地标却
 * 不知道从哪座驿站传送过来最近。这里从 LANDMARKS 与 WAYSTATIONS 现算，方位口径直接
 * 复用 landmarkBearing（驿站 → 地标）。visited 来自存档，只认真驿站 id。纯派生，
 * 不进协议、不进存档。
 *
 * ⚠ 提示措辞是 demo 自创。
 */
import { WAYSTATIONS, type Waystation } from '../waystation'
import { landmarkBearing, landmarkOf, landmarkPos } from './landmarks'

export interface LandmarkAccess {
  landmarkId: string
  landmarkName: string
  stationId: string
  stationName: string
  /** 驿站到地标的直线距离（整数像素） */
  distance: number
  /** 站在驿站看地标的方位（八方 / 此处） */
  bearing: string
  visited: boolean
  text: string
}

export function landmarkAccess(id: unknown, visited: readonly string[]): LandmarkAccess | null {
  if (typeof id !== 'string') return null
  const l = landmarkOf(id)
  if (!l) return null
  const p = landmarkPos(l)

  let best: Waystation = WAYSTATIONS[0]
  let bestD = Infinity
  for (const w of WAYSTATIONS) {
    const d = Math.hypot(w.x - p.x, w.y - p.y)
    if (d < bestD) { bestD = d; best = w }
  }

  const seen = Array.isArray(visited) && visited.some((v) => v === best.id)
  const distance = Math.round(bestD)
  const bearing = landmarkBearing(l.id, best.x, best.y)
  const tail = seen ? '' : '，尚未踏勘'
  const where = bearing === '此处' ? '就在驿站旁' : `在驿站${bearing}方约 ${distance} px`
  return {
    landmarkId: l.id,
    landmarkName: l.name,
    stationId: best.id,
    stationName: best.name,
    distance,
    bearing,
    visited: seen,
    text: `最近驿站：${best.name}，${where}${tail}`,
  }
}
