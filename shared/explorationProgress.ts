import { WAYSTATIONS, type WaystationId } from './waystation'
import { ringAt } from './map'
import type { Terrain } from './map'

/**
 * 探索进度 —— 从踏勘过的驿站现算「去了几座、覆盖几带、完成几成」。
 *
 * 全屏地图顶部报「去了 3/9 座驿站」，但玩家还想知道「四带走了几带」——
 * 那是探索这件事真正的进度。驿站坐标和 ringAt 都在，这件事纯派生就能算，
 * 和属性/天色一样从已有数据现算，不进协议、不进存档。
 *
 * ⚠ 「覆盖几带」的口径是 demo 自创（官方没有驿站系统）。
 */
export interface ExplorationProgress {
  stations: { got: number; all: number }
  zones: { got: number; all: number }
  /** 踏勘驿站占比，0..100（取整） */
  percent: number
}

/** 驿站所在带。用 waystation 坐标现算，不另抄一份带归属 */
function zoneOf(id: WaystationId): Terrain | null {
  const w = WAYSTATIONS.find((x) => x.id === id)
  return w ? ringAt(w.x, w.y) : null
}

export function explorationProgress(visited: readonly string[]): ExplorationProgress {
  const seen = new Set(
    (Array.isArray(visited) ? visited : []).filter((v): v is string => typeof v === 'string'),
  )
  const gotStations = WAYSTATIONS.filter((w) => seen.has(w.id)).length
  const coveredZones = new Set(
    WAYSTATIONS.filter((w) => seen.has(w.id)).map((w) => zoneOf(w.id)).filter((z): z is Terrain => z !== null),
  )
  const all = WAYSTATIONS.length
  return {
    stations: { got: gotStations, all },
    zones: { got: coveredZones.size, all: 4 },
    percent: all === 0 ? 0 : Math.round((gotStations / all) * 100),
  }
}
