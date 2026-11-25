/**
 * 打造页的**唯一**材料计数口径（纯函数，不碰 DOM / Phaser）。
 *
 * 原来页头摘要与卡片各写一份 `Math.floor` / 裸加，坏 count 会让两处对不上：
 * 页头说「缺料」而卡片按钮还亮着。这里把「一格 count 怎么净化、同类格子怎么
 * 合计、缺口怎么算」收在一处，页头（craftInfo）与每格读数都共用。
 *
 * ⚠ 超大有限数封顶到 MAX_SAFE_INTEGER 而不是归零：宁可把它当成「料够」，
 * 也不能因为一个异常大的存档数字把玩家本来能造的东西判成缺料。
 */
import type { Recipe } from '../../shared/craft'
import type { InventorySlot, ItemId } from '../../shared/types'

/**
 * 一格数量收窄成安全非负整数。非 number / 非有限 / 负数归 0，
 * 小数向下取整，超过安全整数封顶。
 */
export function cleanCount(n: unknown): number {
  if (typeof n !== 'number' || !Number.isFinite(n)) return 0
  const f = Math.floor(n)
  if (f <= 0) return 0
  return Math.min(Number.MAX_SAFE_INTEGER, f)
}

/** 背包里某样东西有几件：只数同类且形状合法的格子，逐格净化后再封顶求和。 */
export function countOfItem(
  inv: readonly InventorySlot[] | null | undefined, itemId: string,
): number {
  if (!Array.isArray(inv)) return 0
  let n = 0
  for (const s of inv as readonly InventorySlot[]) {
    if (!s || s.itemId !== itemId) continue
    n = Math.min(Number.MAX_SAFE_INTEGER, n + cleanCount(s.count))
  }
  return n
}

/** 缺口 = 需要 - 现有，恒非负；坏的需求数按 0 处理。 */
export function shortOf(want: number, have: number): number {
  return Math.max(0, cleanCount(want) - have)
}

export interface RecipeCountRow {
  itemId: ItemId
  want: number
  have: number
  short: number
}

/** 一张方子逐材料的 需要/现有/缺口，全从同一份清洗口径派生。 */
export function recipeCounts(
  recipe: Recipe | null | undefined,
  inv: readonly InventorySlot[] | null | undefined,
): RecipeCountRow[] {
  if (!recipe || !Array.isArray(recipe.costs)) return []
  return recipe.costs.map((c) => {
    const want = cleanCount(c.count)
    const have = countOfItem(inv, c.itemId)
    return { itemId: c.itemId, want, have, short: Math.max(0, want - have) }
  })
}
