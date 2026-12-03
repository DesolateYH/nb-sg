/**
 * 探索值得去的驿站 —— 把尚未踏勘的驿站按周边内容丰富度排序，给玩家一个「下一站去哪」的参考。
 *
 * 为什么要做：exploreRoute 按距离排路线，nextDiscoveryTarget 只挑最近一座。两者都不管
 * 那座驿站周边值不值得。这里用 POI_RADIUS 内的怪、精英与采集点现算「内容分」，
 * 降序列出。visited 来自存档，只认真驿站 id。纯派生，不进协议、不进存档。
 *
 * ⚠ 内容分 = 怪只数 + 精英数 + 采集处数，权重与措辞都是 demo 自创，不是官方数值。
 */
import { WAYSTATIONS } from '../waystation'
import { MOB_SPAWNS } from '../mobs'
import { GATHER_NODES } from '../gather'
import { POI_RADIUS } from './poiComposition'

export interface ExploreWorth {
  stationId: string
  stationName: string
  mobs: number
  elites: number
  gather: number
  score: number
  text: string
}

export function exploreWorthRank(visited: readonly string[]): ExploreWorth[] {
  const seen = Array.isArray(visited) ? new Set(visited) : new Set<string>()
  const rows: ExploreWorth[] = []
  for (const w of WAYSTATIONS) {
    if (seen.has(w.id)) continue
    let mobs = 0
    let elites = 0
    for (const s of MOB_SPAWNS) {
      if (Math.hypot(s.x - w.x, s.y - w.y) > POI_RADIUS) continue
      mobs++
      if (s.elite) elites++
    }
    let gather = 0
    for (const n of GATHER_NODES) {
      if (Math.hypot(n.x - w.x, n.y - w.y) <= POI_RADIUS) gather++
    }
    const score = mobs + elites + gather
    rows.push({
      stationId: w.id,
      stationName: w.name,
      mobs,
      elites,
      gather,
      score,
      text: `${w.name}：内容分 ${score}`,
    })
  }
  // Array.prototype.sort 稳定（ES2019+），同分保持驿站表原顺序
  return rows.sort((a, b) => b.score - a.score)
}
