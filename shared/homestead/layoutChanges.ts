/**
 * 布局改动统计（纯派生，建造预览与撤销前的「这次改了什么」）。
 *
 * 按「建筑 id + 格子」比对两份布局：只在 after 出现的算新增，只在 before 出现的算拆除，
 * 两边都有且等级变高的算升级。非法条目跳过；任一方为 null 时按空家园算。
 * 不进协议、不进存档。
 */
import type { HomesteadLayout, PlacedBuilding } from './types'

export interface LayoutChanges {
  added: number
  removed: number
  upgraded: number
}

function keyOf(p: PlacedBuilding): string {
  return `${p.id}@${p.gx},${p.gy}`
}

function indexOf(layout: HomesteadLayout | null | undefined): Map<string, PlacedBuilding> {
  const map = new Map<string, PlacedBuilding>()
  if (!layout || !Array.isArray(layout.buildings)) return map
  for (const p of layout.buildings) {
    if (!p || typeof p !== 'object') continue
    if (typeof p.id !== 'string' || !Number.isSafeInteger(p.gx) || !Number.isSafeInteger(p.gy)) continue
    map.set(keyOf(p), p)
  }
  return map
}

export function layoutChanges(
  before: HomesteadLayout | null | undefined,
  after: HomesteadLayout | null | undefined,
): LayoutChanges {
  const a = indexOf(before)
  const b = indexOf(after)
  let added = 0
  let removed = 0
  let upgraded = 0
  for (const [k, p] of b) {
    const old = a.get(k)
    if (!old) added++
    else if (p.level > old.level) upgraded++
  }
  for (const k of a.keys()) {
    if (!b.has(k)) removed++
  }
  return { added, removed, upgraded }
}
