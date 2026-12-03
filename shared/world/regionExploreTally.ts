/**
 * 分带踏勘计数 —— 每一带各踏勘了几座驿站、认得几处地标，以及整带是否已走完。
 *
 * 为什么要做：regionDiscovery 只回答「这一带有没有去过」，玩家看不出「溪谷才去了两座，
 * 还差两座就能说走遍溪谷」。这里按带给出计数与完成标记，供地图 / 探索页读数用。
 * 驿站与地标的归带都从静态表现算（regionAt / LANDMARKS.band），visited 与已见地标
 * 来自存档，是外部输入，只认真 id，重复与脏值不计入。纯派生，不进协议、不进存档。
 *
 * ⚠ 「整带踏勘完」的口径是 demo 自创：一带没有驿站时永远不算完成。
 */
import { WAYSTATIONS } from '../waystation'
import { LANDMARKS } from './landmarks'
import { REGIONS, regionAt, type RegionId } from './regions'

export interface RegionExploreTally {
  id: RegionId
  name: string
  stations: { visited: number; total: number }
  landmarks: { seen: number; total: number }
  /** 驿站全部踏勘过（且该带至少有一座驿站） */
  complete: boolean
  text: string
}

function realIds(list: unknown, real: Set<string>): Set<string> {
  const out = new Set<string>()
  if (!Array.isArray(list)) return out
  for (const v of list) {
    if (typeof v === 'string' && real.has(v)) out.add(v)
  }
  return out
}

export function regionExploreTally(
  visited: readonly string[],
  seenLandmarks: readonly string[],
): RegionExploreTally[] {
  const stationIds = new Set<string>(WAYSTATIONS.map((w) => w.id))
  const landmarkIds = new Set<string>(LANDMARKS.map((l) => l.id))
  const seenStations = realIds(visited, stationIds)
  const seenMarks = realIds(seenLandmarks, landmarkIds)

  return REGIONS.map((r) => {
    const stations = WAYSTATIONS.filter((w) => regionAt(w.x, w.y)?.id === r.id)
    const marks = LANDMARKS.filter((l) => l.band === r.id)
    const sv = stations.filter((w) => seenStations.has(w.id)).length
    const lv = marks.filter((l) => seenMarks.has(l.id)).length
    return {
      id: r.id,
      name: r.name,
      stations: { visited: sv, total: stations.length },
      landmarks: { seen: lv, total: marks.length },
      complete: stations.length > 0 && sv === stations.length,
      text: `驿站 ${sv}/${stations.length} · 地标 ${lv}/${marks.length}`,
    }
  })
}
