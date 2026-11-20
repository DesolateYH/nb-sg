import { HOMESTEAD_MAX_BUILDING_LEVEL, buildingDef, isDecor } from './catalog'
import { buildingAt } from './layout'
import type { HomesteadBuildingId, HomesteadLayout, PlacedBuilding } from './types'

/**
 * 建筑升级。
 *
 * 数值全部 **demo 自创**：QQ三国 家园的建筑升级费用从未公开。曲线取
 * `⌊造价 × 3 × 当前级 / 5⌋ + 30 × 当前级` —— 一级一级抬价，但不指数爆炸，
 * 让「升满一栋」大致等于再造两栋的费用。
 *
 * 升级只改 `PlacedBuilding.level`，不动坐标与占地，所以不会破坏布局的
 * 边界/重叠不变式。装饰固定 1 级：它的价值在装饰分，升级没有意义。
 */

const validLevel = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 1

/** 把一栋建筑从 level 级升到下一级要花多少五铢。坏输入不报价（0） */
export function upgradeCost(id: HomesteadBuildingId, level: number): number {
  const d = buildingDef(id)
  if (!d || !validLevel(level)) return 0
  return Math.floor(d.cost * 3 * level / 5) + 30 * level
}

/** 这栋建筑能升到几级。装饰固定 1 级 */
export function maxBuildingLevel(id: HomesteadBuildingId): number {
  const d = buildingDef(id)
  if (!d) return 0
  return isDecor(id) ? 1 : HOMESTEAD_MAX_BUILDING_LEVEL
}

export interface UpgradeCheck {
  ok: boolean
  reason: string
}

/**
 * 能不能升。要求：建筑合法、等级是整数、没到上限、家园等级够（≥ 目标级）。
 * 家园等级不够那一条把升级绑在家园扩张上 —— 不扩张就堆不满一栋。
 */
export function canUpgrade(p: PlacedBuilding | null | undefined, homeLevel: number): UpgradeCheck {
  if (!p || typeof p !== 'object') return { ok: false, reason: '没有建筑' }
  if (!buildingDef(p.id)) return { ok: false, reason: '未知建筑' }
  if (!validLevel(p.level)) return { ok: false, reason: '等级非法' }
  const max = maxBuildingLevel(p.id)
  if (p.level >= max) return { ok: false, reason: '已达上限' }
  if (!validLevel(homeLevel) || homeLevel < p.level + 1) {
    return { ok: false, reason: '家园等级不足' }
  }
  return { ok: true, reason: '' }
}

/** 等级带来的产出倍率（千分比）。每升一级 +250‰，上限 1500‰ */
export function levelMulPermille(level: number): number {
  if (!validLevel(level)) return 1000
  return 1000 + 250 * Math.min(level - 1, HOMESTEAD_MAX_BUILDING_LEVEL - 1)
}

/**
 * 升一格子上那栋建筑。成功返回新布局与升完的条目；没命中返回原对象。
 * 纯函数：不改入参、不碰其他建筑。
 */
export function upgradeBuilding(
  layout: HomesteadLayout | null | undefined,
  gx: number,
  gy: number,
  homeLevel: number,
): { layout: HomesteadLayout; upgraded: PlacedBuilding | null } {
  const hit = buildingAt(layout, gx, gy)
  if (!hit || !canUpgrade(hit, homeLevel).ok || !layout || !Array.isArray(layout.buildings)) {
    const fallback: HomesteadLayout = layout && typeof layout === 'object' && Array.isArray(layout.buildings)
      ? layout
      : { buildings: [], expansions: 0 }
    return { layout: fallback, upgraded: null }
  }
  const i = layout.buildings.indexOf(hit)
  const next: PlacedBuilding = { ...hit, level: hit.level + 1 }
  return {
    layout: {
      ...layout,
      buildings: [...layout.buildings.slice(0, i), next, ...layout.buildings.slice(i + 1)],
    },
    upgraded: next,
  }
}
