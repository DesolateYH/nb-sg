/**
 * 地标周边构成 —— 一处地标方圆 POI_RADIUS 之内有哪些怪、哪些采集点。
 *
 * 为什么要做：poiComposition 只描述驿站周边，玩家站在地标前（不在驿站）想知道
 * 「这里能打什么、能收什么」时没有对应读数。这里沿用同一半径与同一口径，
 * 从 landmarkPos 与静态刷怪表、采集表现算，不另存数据、不进协议、不进存档。
 *
 * ⚠ 半径直接复用 POI_RADIUS，措辞是 demo 自创。
 */
import { MOB_SPAWNS, MOBS } from '../mobs'
import { GATHER_NODES } from '../gather'
import { ITEMS } from '../items'
import { landmarkOf, landmarkPos } from './landmarks'
import { POI_RADIUS } from './poiComposition'

export interface LandmarkNearby {
  landmarkId: string
  mobs: { type: string; name: string; count: number; elites: number }[]
  gather: { item: string; itemName: string; count: number }[]
  summary: string
}

/** 未知 / 非字符串 id 返回 null */
export function landmarkNearby(id: unknown): LandmarkNearby | null {
  if (typeof id !== 'string') return null
  const l = landmarkOf(id)
  if (!l) return null
  const p = landmarkPos(l)

  const mobMap = new Map<string, { type: string; name: string; count: number; elites: number }>()
  for (const s of MOB_SPAWNS) {
    if (Math.hypot(s.x - p.x, s.y - p.y) > POI_RADIUS) continue
    let g = mobMap.get(s.type)
    if (!g) {
      g = { type: s.type, name: MOBS[s.type].name, count: 0, elites: 0 }
      mobMap.set(s.type, g)
    }
    g.count++
    if (s.elite) g.elites++
  }

  const gatherMap = new Map<string, { item: string; itemName: string; count: number }>()
  for (const n of GATHER_NODES) {
    if (Math.hypot(n.x - p.x, n.y - p.y) > POI_RADIUS) continue
    let g = gatherMap.get(n.item)
    if (!g) {
      g = { item: n.item, itemName: ITEMS[n.item].name, count: 0 }
      gatherMap.set(n.item, g)
    }
    g.count++
  }

  const mobs = [...mobMap.values()].sort((a, b) => b.count - a.count)
  const gather = [...gatherMap.values()].sort((a, b) => b.count - a.count)
  const total = mobs.reduce((a, m) => a + m.count, 0)
  const elites = mobs.reduce((a, m) => a + m.elites, 0)
  const mobPart = total > 0 ? `周边 ${total} 只怪（精英 ${elites}）` : '周边没有怪'
  const gatherPart = gather.length > 0
    ? `可收 ${gather.map((g) => g.itemName).join('、')}`
    : '周边没有采集点'
  return { landmarkId: l.id, mobs, gather, summary: `${mobPart}；${gatherPart}` }
}
