/**
 * 驿站周边构成 —— 每座驿站（点位）方圆一段直线距离内有哪些怪、哪些采集点。
 *
 * 为什么要做：驿站只告诉玩家「这里能传送」，没说「周边是什么货色」。玩家站在驿站里
 * 决定往哪走时，需要一句「周边有几只怪、其中几只精英、能收什么」。这里从 MOB_SPAWNS
 * 与 GATHER_NODES 按半径现算，不另存数据，不进协议、不进存档。
 *
 * ⚠ 半径 POI_RADIUS 与摘要措辞是 demo 自创。
 */
import { waystationOf } from '../waystation'
import { MOB_SPAWNS, MOBS } from '../mobs'
import { GATHER_NODES } from '../gather'
import { ITEMS } from '../items'

/** 直线半径（px）。demo 自创：约等于两个驿站之间距离的三分之一，够「站这儿能看见」 */
export const POI_RADIUS = 600

export interface PoiMobGroup {
  type: string
  name: string
  count: number
  elites: number
}

export interface PoiGatherGroup {
  item: string
  itemName: string
  count: number
}

export interface PoiComposition {
  id: string
  name: string
  mobs: PoiMobGroup[]
  gather: PoiGatherGroup[]
  summary: string
}

/** 未知 / 非字符串 id 返回 null */
export function poiComposition(id: unknown): PoiComposition | null {
  if (typeof id !== 'string') return null
  const w = waystationOf(id)
  if (!w) return null

  const mobMap = new Map<string, PoiMobGroup>()
  for (const s of MOB_SPAWNS) {
    if (Math.hypot(s.x - w.x, s.y - w.y) > POI_RADIUS) continue
    let g = mobMap.get(s.type)
    if (!g) {
      g = { type: s.type, name: MOBS[s.type].name, count: 0, elites: 0 }
      mobMap.set(s.type, g)
    }
    g.count++
    if (s.elite) g.elites++
  }

  const gatherMap = new Map<string, PoiGatherGroup>()
  for (const n of GATHER_NODES) {
    if (Math.hypot(n.x - w.x, n.y - w.y) > POI_RADIUS) continue
    let g = gatherMap.get(n.item)
    if (!g) {
      g = { item: n.item, itemName: ITEMS[n.item].name, count: 0 }
      gatherMap.set(n.item, g)
    }
    g.count++
  }

  const mobs = [...mobMap.values()]
  const gather = [...gatherMap.values()]
  const total = mobs.reduce((a, m) => a + m.count, 0)
  const elites = mobs.reduce((a, m) => a + m.elites, 0)
  const mobPart = total > 0 ? `周边 ${total} 只怪（精英 ${elites}）` : '周边没有怪'
  const gatherPart = gather.length > 0
    ? `可收 ${gather.map((g) => g.itemName).join('、')}`
    : '周边没有采集点'
  return { id: w.id, name: w.name, mobs, gather, summary: `${mobPart}；${gatherPart}` }
}
