import { RECIPES } from '../../shared/craft'
import type { InventorySlot, ItemId } from '../../shared/types'

/**
 * 打造页开头那行总览：**纯函数**，从背包/五铢/等级现算。
 *
 * 原来三个方子逐条标了缺什么，但玩家得一行行读完才知道「我现在到底能不能造」。
 * 总览把这件事压缩成四个数：可造 / 等级未到 / 缺料 / 缺钱，
 * 细节仍留在每张卡片上。判据和 renderCraft 的按钮 disabled 用的是同一份数据。
 */
/**
 * 背包里某样东西有几件 —— 打造页的**唯一**计数口径。
 *
 * 原来页头摘要在这里按「有限非负数向下取整」算，卡片那几行却直接裸加
 * s.count：一格 NaN 就能让卡片画出「残玉 NaN/2」、按钮却还亮着，
 * 和页头说的「缺料」自相矛盾。抽出来给两处共用，坏值一律归 0。
 */
export function inventoryCountOf(
  inv: readonly InventorySlot[] | null | undefined, itemId: string,
): number {
  if (!Array.isArray(inv)) return 0
  let n = 0
  for (const s of inv as readonly InventorySlot[]) {
    if (!s || s.itemId !== itemId) continue
    if (!Number.isFinite(s.count)) continue
    n += Math.max(0, Math.floor(s.count))
  }
  return n
}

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
  const lv = Number.isFinite(level) ? level : 1
  const money = Number.isFinite(wuzhu) ? Math.max(0, wuzhu) : 0
  const out: CraftSummary = {
    total: RECIPES.length, craftable: 0, levelLocked: 0, shortMaterials: 0, shortMoney: 0,
  }
  for (const r of RECIPES) {
    const lvOk = lv >= r.level
    const matOk = r.costs.every((c) => inventoryCountOf(inv, c.itemId) >= c.count)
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
