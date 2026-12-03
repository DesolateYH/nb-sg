import { HOMESTEAD_MAX_LEVEL, buildingDef } from './catalog'
import { maxBuildingLevel } from './upgrade'
import type { HomesteadLayout, PlacedBuilding } from './types'

/**
 * 家园等级与地块扩张 —— 全部从布局派生。
 *
 * `prosperity`（繁荣度）= 所有建筑的等级之和；家园等级 =
 * `1 + ⌊prosperity / 6⌋ + 扩建次数`，封顶 9 级。扩建次数是布局里唯一
 * 不能从建筑反推的字段，所以它真的存下来；等级本身不存，每次现算。
 *
 * 数值全部 demo 自创。6 点繁荣度升一级的取法：六栋一级建筑（或两栋三级
 * 建筑）刚好一级，和「一块地摆满六间小屋」的画面直觉一致。
 */

const validCount = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0

const buildingsOf = (layout: HomesteadLayout | null | undefined): readonly PlacedBuilding[] =>
  layout && typeof layout === 'object' && Array.isArray(layout.buildings) ? layout.buildings : []

/**
 * 繁荣度：合法建筑的等级之和。坏条目跳过；超过该建筑上限的等级按上限计，
 * 否则存档里一个 48 级的建筑就能不花扩建费把家园顶到满级。
 */
export function prosperity(layout: HomesteadLayout | null | undefined): number {
  let n = 0
  for (const p of buildingsOf(layout)) {
    if (!p || typeof p !== 'object' || !buildingDef(p.id)) continue
    if (!Number.isSafeInteger(p.level) || p.level < 1) continue
    n += Math.min(p.level, maxBuildingLevel(p.id))
  }
  return n
}

/** 第 level 级对应的繁荣度门槛（不含扩建）。homesteadLevel 的逆 */
export function prosperityForLevel(level: number): number {
  if (!validCount(level) || level < 1) return 0
  return (level - 1) * 6
}

/** 家园等级。扩建次数直接加在自然等级上，封顶 MAX */
export function homesteadLevel(layout: HomesteadLayout | null | undefined): number {
  const exp = layout && validCount(layout.expansions) ? layout.expansions : 0
  const raw = 1 + Math.floor(prosperity(layout) / 6) + exp
  return Math.max(1, Math.min(raw, HOMESTEAD_MAX_LEVEL))
}

/** 再买一次扩建要花多少五铢（demo 自创） */
export function expansionCost(currentLevel: number): number {
  if (!validCount(currentLevel) || currentLevel < 1) return 0
  return 300 + 180 * currentLevel
}

export interface ExpandCheck {
  ok: boolean
  reason: string
}

export function canExpand(
  layout: HomesteadLayout | null | undefined,
  wuzhu: number,
): ExpandCheck {
  if (!validCount(wuzhu)) return { ok: false, reason: '钱数非法' }
  if (homesteadLevel(layout) >= HOMESTEAD_MAX_LEVEL) return { ok: false, reason: '家园已满级' }
  if (wuzhu < expansionCost(homesteadLevel(layout))) return { ok: false, reason: '五铢不够' }
  return { ok: true, reason: '' }
}

/**
 * 买一次扩建。只加 `expansions`，建筑列表原样保留；钱不够或满级返回 null。
 * `cost` 一并返回，调用方据此从背包扣钱（背包通道复用既有 server/inventory）。
 */
export function expand(
  layout: HomesteadLayout | null | undefined,
  wuzhu: number,
): { layout: HomesteadLayout; cost: number } | null {
  const check = canExpand(layout, wuzhu)
  if (!check.ok) return null
  const base: HomesteadLayout = layout && typeof layout === 'object'
    ? layout
    : { buildings: [], expansions: 0 }
  const cost = expansionCost(homesteadLevel(base))
  return {
    layout: { ...base, expansions: (validCount(base.expansions) ? base.expansions : 0) + 1 },
    cost,
  }
}
