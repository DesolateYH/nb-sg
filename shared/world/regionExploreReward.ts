/**
 * 分带探索奖励 —— 把一带走完（驿站踏勘完、地标认全）能得到什么，按带列出来。
 *
 * 为什么要做：regionExploreTally 给出计数与完成标记，但玩家看不到「走完这一带有什么好处」。
 * 这里每带配一份奖励（demo 自创），完成判据与 regionExploreTally 同口径：该带有驿站的
 * 须全部踏勘，有地标的须全部认过，且至少有一项。只给读数，不发物品、不进存档。
 *
 * ⚠ 奖励物品与数量是 demo 自创（官方无分带奖励）。
 */
import { ITEMS } from '../items'
import type { ItemId } from '../types'
import { regionExploreTally } from './regionExploreTally'
import { REGIONS, type RegionId } from './regions'

export interface RegionExploreRewardDef {
  band: RegionId
  item: ItemId
  count: number
}

/** 四带各一份奖励。demo 自创 */
export const REGION_EXPLORE_REWARD: readonly RegionExploreRewardDef[] = [
  { band: 'bamboo', item: 'jinchuangyao', count: 2 },
  { band: 'creek', item: 'huichengfu', count: 1 },
  { band: 'ruins', item: 'yufu', count: 1 },
  { band: 'scree', item: 'chitiekuang', count: 3 },
]

export interface RegionExploreReward {
  id: RegionId
  name: string
  earned: boolean
  itemName: string
  count: number
  text: string
}

export function regionExploreReward(
  visited: readonly string[],
  seenLandmarks: readonly string[],
): RegionExploreReward[] {
  const tally = regionExploreTally(visited, seenLandmarks)
  return REGIONS.map((r) => {
    const def = REGION_EXPLORE_REWARD.find((d) => d.band === r.id)!
    const t = tally.find((x) => x.id === r.id)!
    const hasAny = t.stations.total + t.landmarks.total > 0
    const stationsOk = t.stations.total === 0 || t.stations.visited === t.stations.total
    const marksOk = t.landmarks.total === 0 || t.landmarks.seen === t.landmarks.total
    const earned = hasAny && stationsOk && marksOk
    const itemName = ITEMS[def.item].name
    const missing: string[] = []
    if (!stationsOk) missing.push(`${t.stations.total - t.stations.visited} 座驿站`)
    if (!marksOk) missing.push(`${t.landmarks.total - t.landmarks.seen} 处地标`)
    const text = earned
      ? `已达成：获得 ${itemName} ×${def.count}`
      : hasAny
        ? `还差 ${missing.join('、')}，可得 ${itemName} ×${def.count}`
        : '本带暂无可探索内容'
    return { id: r.id, name: r.name, earned, itemName, count: def.count, text }
  })
}
