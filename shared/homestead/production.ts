import { buildingDef } from './catalog'
import { levelMulPermille } from './upgrade'
import type { ItemId } from '../types'
import type { HomesteadLayout, PlacedBuilding } from './types'

/**
 * 种植 / 养殖产出。
 *
 * 全部整数运算，避免浮点在两个端点算出不同的收获量（家园数据不进协议，
 * 但两端仍要各算各的，浮点误差会让「同一块地」长出不同数量的竹笋）。
 *
 * 三条 demo 自创的规则：
 *   1. 建筑每升一级，每轮**多产 1 个**（不按倍率，取整可预测）
 *   2. 风水 / 舒适每 100‰ 加成，**多产 1 个**
 *   3. 风水按 `四舍五入(基础周期 × 1000 / 风水‰)` 缩短（测试钉住的是 round，如 62.5 → 63），**保底 10 秒** —— 加成不能把
 *      周期压成 0，否则「收菜」变成每帧刷背包
 */

const MIN_CYCLE_S = 10

const validInt = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0
const validPermille = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0

const producersOf = (layout: HomesteadLayout | null | undefined): PlacedBuilding[] => {
  if (!layout || typeof layout !== 'object' || !Array.isArray(layout.buildings)) return []
  return layout.buildings.filter((p): p is PlacedBuilding =>
    !!p && typeof p === 'object' && !!buildingDef(p.id) && !!buildingDef(p.id)!.item)
}

/** 这一栋的一轮周期（秒）。风水加速，坏风水退化到基础周期 */
export function productionCycleS(p: PlacedBuilding, fengshuiPermille: number): number {
  const d = buildingDef(p?.id)
  if (!d || !d.cycleS) return 0
  const base = d.cycleS
  if (!validPermille(fengshuiPermille)) return base
  return Math.max(MIN_CYCLE_S, Math.round(base * 1000 / fengshuiPermille))
}

/**
 * 这一栋一轮产多少。等级倍率来自 upgrade.levelMulPermille：
 * 1000 → 0 加成、1250 → +1、1500 → +2；bonus 每 100‰ 再 +1。
 * 非产出建筑返回 0；坏加成不当作收益来源。
 */
export function producerYield(p: PlacedBuilding, bonusPermille: number): { item: ItemId; count: number } {
  const d = buildingDef(p?.id)
  if (!d || !d.item || !d.yield) return { item: 'wuzhu', count: 0 }
  if (!validPermille(bonusPermille)) return { item: d.item, count: 0 }
  const lvBonus = Math.floor((levelMulPermille(p.level) - 1000) / 250)
  const otherBonus = Math.floor((bonusPermille - 1000) / 100)
  const count = Math.max(0, d.yield + lvBonus + otherBonus)
  return { item: d.item, count }
}

/**
 * 累计整秒 → 成熟了几轮、还剩多少秒。
 * 坏输入（NaN / 负数 / 小数 / 零周期）一律 @{cycles:0, restS:0}，
 * 绝不返回 NaN——那会让 carry 在下一轮继续烂下去。
 */
export function grow(carryS: number, elapsedS: number, cycleS: number): { cycles: number; restS: number } {
  if (!validInt(carryS) || !validInt(elapsedS) || !validInt(cycleS) || cycleS === 0) {
    return { cycles: 0, restS: 0 }
  }
  const total = carryS + elapsedS
  return { cycles: Math.floor(total / cycleS), restS: total % cycleS }
}

/** 按物品聚合一轮产量。顺序按建筑在布局里首次出现的次序，结果可复现 */
export function productionTotals(
  layout: HomesteadLayout | null | undefined,
  fengshuiPermille: number,
  bonusPermille: number,
): { item: ItemId; count: number }[] {
  const totals = new Map<ItemId, number>()
  for (const p of producersOf(layout)) {
    const { item, count } = producerYield(p, bonusPermille)
    if (count > 0) totals.set(item, (totals.get(item) ?? 0) + count)
  }
  return [...totals].map(([item, count]) => ({ item, count }))
}

export interface CollectResult {
  gains: { item: ItemId; count: number }[]
  /** 每栋产出建筑的新余秒，与该建筑在 producersOf 里的顺序一致 */
  carry: number[]
}

/**
 * 走完 elapsedS 秒，按每栋自己的周期收菜。
 * carry 是与产出建筑一一对应的余秒数组；长度不一致时短的按 0、多的忽略。
 * 不改入参，gains 按物品聚合，可以直接喂给既有背包 addItem 通道。
 */
export function collectProduction(
  layout: HomesteadLayout | null | undefined,
  carry: readonly number[] | null | undefined,
  elapsedS: number,
  fengshuiPermille: number,
  bonusPermille: number,
): CollectResult {
  const producers = producersOf(layout)
  const arr = Array.isArray(carry) ? carry : []
  const totals = new Map<ItemId, number>()
  const nextCarry: number[] = []
  for (let i = 0; i < producers.length; i++) {
    const p = producers[i]
    const cycle = productionCycleS(p, fengshuiPermille)
    const g = grow(validInt(arr[i]) ? arr[i] : 0, elapsedS, cycle)
    nextCarry.push(g.restS)
    if (g.cycles <= 0) continue
    const y = producerYield(p, bonusPermille)
    if (y.count > 0) totals.set(y.item, (totals.get(y.item) ?? 0) + y.count * g.cycles)
  }
  return { gains: [...totals].map(([item, count]) => ({ item, count })), carry: nextCarry }
}
