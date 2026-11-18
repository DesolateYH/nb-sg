import { RECIPES } from '../../shared/craft'
import type { InventorySlot, ItemId } from '../../shared/types'

/**
 * 打造页开头那行总览：**纯函数**，从背包/五铢/等级现算。
 *
 * 原来三个方子逐条标了缺什么，但玩家得一行行读完才知道「我现在到底能不能造」。
 * 总览把这件事压缩成四个数：可造 / 等级未到 / 缺料 / 缺钱，
 * 细节仍留在每张卡片上。判据和 renderCraft 的按钮 disabled 用的是同一份数据。
 */
export interface CraftSummary {
  total: number
  craftable: number
  levelLocked: number
  shortMaterials: number
  shortMoney: number
}

export function craftSummary(
  inv: readonly InventorySlot[] | null | undefined, wuzhu: number, level: number,
  nearSmith: boolean,
): CraftSummary {
  const slots: readonly InventorySlot[] = Array.isArray(inv)
    ? inv as readonly InventorySlot[]
    : []
  const have = new Map<ItemId, number>()
  for (const s of slots) {
    if (!s || typeof s.itemId !== 'string') continue
    const n = Number.isFinite(s.count) ? Math.max(0, Math.floor(s.count)) : 0
    have.set(s.itemId, (have.get(s.itemId) ?? 0) + n)
  }
  const lv = Number.isFinite(level) ? level : 1
  const money = Number.isFinite(wuzhu) ? Math.max(0, wuzhu) : 0
  const out: CraftSummary = {
    total: RECIPES.length, craftable: 0, levelLocked: 0, shortMaterials: 0, shortMoney: 0,
  }
  for (const r of RECIPES) {
    const lvOk = lv >= r.level
    const matOk = r.costs.every((c) => (have.get(c.itemId) ?? 0) >= c.count)
    const moneyOk = money >= r.wuzhu
    if (!lvOk) out.levelLocked++
    if (!matOk) out.shortMaterials++
    if (!moneyOk) out.shortMoney++
    // 和卡片上的打造按钮同一把锁：不在铁匠炉前，一个也点不动。
    // 页头若照报「可造 N」，玩家会以为自己看错了。
    if (nearSmith && lvOk && matOk && moneyOk) out.craftable++
  }
  return out
}
