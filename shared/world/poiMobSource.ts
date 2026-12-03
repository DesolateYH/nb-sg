/**
 * 怪物出没 —— 想遇到某种怪，去哪座驿站周边找，顺带看有几只精英。
 *
 * 为什么要做：poiComposition 是「驿站周边有什么怪」，玩家反过来常问「我想打红貂练级，
 * 去哪儿」。这里按 POI_RADIUS 现算：每座驿站周边该种怪的只数与其中精英数，按只数降序，
 * 同数保持驿站表原顺序。visited 来自存档，只认真驿站 id。刷怪点坐标只读 MOB_SPAWNS。
 * 纯派生，不进协议、不进存档。
 *
 * ⚠ 排序口径与措辞是 demo 自创。
 */
import { WAYSTATIONS } from '../waystation'
import { MOB_SPAWNS, MOBS } from '../mobs'
import { POI_RADIUS } from './poiComposition'

export interface PoiMobSource {
  stationId: string
  stationName: string
  /** 半径内该种怪的只数（≥1） */
  count: number
  /** 其中精英数 */
  elites: number
  visited: boolean
  text: string
}

export function poiMobSource(mobType: unknown, visited: readonly string[]): PoiMobSource[] {
  if (typeof mobType !== 'string') return []
  const spawns = MOB_SPAWNS.filter((s) => s.type === mobType)
  if (spawns.length === 0) return []
  const name = MOBS[mobType as keyof typeof MOBS].name
  const seen = Array.isArray(visited) ? new Set(visited) : new Set<string>()

  const rows: PoiMobSource[] = []
  for (const w of WAYSTATIONS) {
    const near = spawns.filter((s) => Math.hypot(s.x - w.x, s.y - w.y) <= POI_RADIUS)
    if (near.length === 0) continue
    const elites = near.filter((s) => s.elite).length
    rows.push({
      stationId: w.id,
      stationName: w.name,
      count: near.length,
      elites,
      visited: seen.has(w.id),
      text: `${w.name}：周边 ${near.length} 只${name}（精英 ${elites}）`,
    })
  }
  // Array.prototype.sort 稳定（ES2019+），同只数保持驿站表原顺序
  return rows.sort((a, b) => b.count - a.count)
}
