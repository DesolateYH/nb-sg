/**
 * 经济读数：把价目表读成玩家能用的数字与一行文案。
 * 纯函数；不进协议/存档。数值全部取自既有表，不引入新数值。
 */
import { BUYBACK, STOCK } from './npc'
import { ITEMS } from './items'
import type { ItemId } from './types'

/**
 * 一件东西「占一格值多少钱」= 货郎回收价。用于背包判断「这格值不值得留」。
 * 货郎不收的（货币、造物）、原型键、非字符串、坏价格一律 0。
 */
export function valuePerSlot(item: ItemId): number {
  if (typeof item !== 'string') return 0
  if (!Object.prototype.hasOwnProperty.call(BUYBACK, item)) return 0
  const price = BUYBACK[item]
  return price === undefined || !Number.isFinite(price) ? 0 : price
}

/**
 * 「把背包全卖给货郎能得多少」的一行报价文案。
 * 与逐格卖货同一张表、同一口径；空/坏背包给 0。
 */
export function sellAllEstimateText(
  inventory: readonly { itemId: ItemId; count: number }[],
): string {
  let total = 0
  if (Array.isArray(inventory)) {
    for (const s of inventory) {
      if (!s || typeof s.itemId !== 'string') continue
      if (!Number.isSafeInteger(s.count) || s.count <= 0) continue
      total += valuePerSlot(s.itemId) * s.count
    }
  }
  if (!Number.isSafeInteger(total)) total = 0
  return `全卖可得 ${total} 五铢`
}

/**
 * 一个回血道具「每点生命多少钱」= 售价 / 回血量。
 *
 * 让「买药回血 vs 脱战等回血」有个能比较的读数。只认商店在卖的、
 * 且确实是 heal 类消耗品（金创药）；回城符等非回血道具、坏价/坏回血量返回 0。
 */
export function healCostPerHp(item: ItemId): number {
  if (typeof item !== 'string') return 0
  if (!Object.prototype.hasOwnProperty.call(STOCK, item)) return 0
  if (!Object.prototype.hasOwnProperty.call(ITEMS, item)) return 0
  const def = ITEMS[item]
  if (!def.use || def.use.kind !== 'heal') return 0
  const price = STOCK[item]
  const amount = def.use.amount
  if (price === undefined || !Number.isFinite(price) || price <= 0) return 0
  if (!Number.isFinite(amount) || amount <= 0) return 0
  return price / amount
}
