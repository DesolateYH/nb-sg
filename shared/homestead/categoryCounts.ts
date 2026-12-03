/**
 * 家园按类别计数（纯派生，家园概览页的「田多少、屋多少」）。
 *
 * 逐栋取建筑定义的类别（buildingDef 查表，未知建筑跳过），按类别名升序给出
 * [{category, count}]。只列出出现过的类别。不进协议、不进存档。
 */
import { buildingDef } from './catalog'
import type { HomesteadLayout } from './types'

export interface CategoryCount {
  category: string
  count: number
}

export function categoryCounts(layout: HomesteadLayout | null | undefined): CategoryCount[] {
  if (!layout || !Array.isArray(layout.buildings)) return []
  const tally = new Map<string, number>()
  for (const p of layout.buildings) {
    if (!p || typeof p !== 'object') continue
    const d = buildingDef(p.id)
    if (!d) continue
    tally.set(d.category, (tally.get(d.category) ?? 0) + 1)
  }
  return [...tally.entries()]
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => (a.category < b.category ? -1 : a.category > b.category ? 1 : 0))
}
