/**
 * 地标旅行小贴士 —— 每座地标旁边「顺路能做什么」的一段派生提示。
 *
 * 为什么要做：地标只有名字和一句说明，玩家站到跟前不知道附近哪儿能歇脚、哪儿能收东西、
 * 这一带该什么等级来。这里把既有的驿站、采集点、等级带按直线距离现算成几行提示。
 * 全部从静态表派生，不新增坐标，不进协议、不进存档。
 *
 * ⚠ 「约 N px」的距离口径与提示措辞是 demo 自创。
 */
import { WAYSTATIONS } from '../waystation'
import { GATHER_NODES } from '../gather'
import { ITEMS } from '../items'
import { landmarkOf, landmarkPos } from './landmarks'
import { regionLevelRange, regionOf } from './regions'

export interface LandmarkTravelTip {
  landmarkId: string
  /** 直线距离最近的驿站 */
  waystation: { id: string; name: string; dist: number }
  /** 直线距离最近的采集点 */
  gather: { id: string; itemName: string; dist: number }
  /** 所在带的推荐等级，如 Lv.5~10 */
  levelText: string
  /** 已排好的三行提示，UI 可直接展示 */
  lines: string[]
}

/** 取离 (x, y) 最近的一项；并列取先出现者 */
function nearestOf<T extends { x: number; y: number }>(
  list: readonly T[], x: number, y: number,
): { item: T; dist: number } | null {
  let best: T | null = null
  let bestD = Infinity
  for (const it of list) {
    const d = Math.hypot(it.x - x, it.y - y)
    if (d < bestD) { bestD = d; best = it }
  }
  return best ? { item: best, dist: bestD } : null
}

/** 未知地标 / 非字符串 id 返回 null */
export function landmarkTravelTip(id: unknown): LandmarkTravelTip | null {
  if (typeof id !== 'string') return null
  const l = landmarkOf(id)
  if (!l) return null
  const lv = regionLevelRange(l.band)
  const band = regionOf(l.band)
  const p = landmarkPos(l)
  const w = nearestOf(WAYSTATIONS, p.x, p.y)
  const g = nearestOf(GATHER_NODES, p.x, p.y)
  if (!lv || !band || !w || !g) return null

  const wDist = Math.round(w.dist)
  const gDist = Math.round(g.dist)
  const itemName = ITEMS[g.item.item].name
  return {
    landmarkId: l.id,
    waystation: { id: w.item.id, name: w.item.name, dist: wDist },
    gather: { id: g.item.id, itemName, dist: gDist },
    levelText: lv.text,
    lines: [
      `${band.name}推荐 ${lv.text}`,
      `最近驿站：${w.item.name}，约 ${wDist}px`,
      `最近采集：${itemName}，约 ${gDist}px`,
    ],
  }
}
