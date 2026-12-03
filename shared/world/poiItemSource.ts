/**
 * 物品货源 —— 想收某种采集物，去哪座驿站周边找。
 *
 * 为什么要做：poiComposition 是「驿站周边有什么」，玩家反过来常问「我要收赤铁矿，
 * 去哪儿」。这里按 POI_RADIUS 现算：每座驿站周边有几处该物品的采集点，按处数降序排，
 * 同数保持驿站表原顺序。visited 来自存档，只认真驿站 id。纯派生，不进协议、不进存档。
 *
 * ⚠ 「处数」排序与措辞是 demo 自创。
 */
import { WAYSTATIONS } from '../waystation'
import { GATHER_NODES } from '../gather'
import { POI_RADIUS } from './poiComposition'

export interface PoiItemSource {
  stationId: string
  stationName: string
  /** 半径内该物品的采集点处数（≥1） */
  count: number
  visited: boolean
  text: string
}

export function poiItemSource(itemId: unknown, visited: readonly string[]): PoiItemSource[] {
  if (typeof itemId !== 'string') return []
  const nodes = GATHER_NODES.filter((n) => n.item === itemId)
  if (nodes.length === 0) return []
  const seen = Array.isArray(visited) ? new Set(visited) : new Set<string>()

  const rows: PoiItemSource[] = []
  for (const w of WAYSTATIONS) {
    const count = nodes.filter((n) => Math.hypot(n.x - w.x, n.y - w.y) <= POI_RADIUS).length
    if (count === 0) continue
    rows.push({
      stationId: w.id,
      stationName: w.name,
      count,
      visited: seen.has(w.id),
      text: `${w.name}：周边 ${count} 处可收`,
    })
  }
  // Array.prototype.sort 稳定（ES2019+），同处数保持驿站表原顺序
  return rows.sort((a, b) => b.count - a.count)
}
