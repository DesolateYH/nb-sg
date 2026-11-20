/**
 * 经济读数文案：把既有价目表/背包读成一句句玩家能懂的话。
 * 纯函数；不进协议/存档。全部数值取自既有表，不引入新数值。
 */
import { BUYBACK } from './npc'
import type { ItemId } from './types'

/**
 * 一件物品「占一格值多少钱」= 货郎回收价。用于背包里判断「这格值不值得留」。
 * 货郎不收的（货币、造物）、原型键、非字符串、坏价格一律 0 —— 与卖货同一张表。
 */
export function valuePerSlot(item: ItemId): number {
  if (typeof item !== 'string') return 0
  if (!Object.prototype.hasOwnProperty.call(BUYBACK, item)) return 0
  const price = BUYBACK[item]
  return price === undefined || !Number.isFinite(price) ? 0 : price
}

/**
 * 一行「全卖可得 X 五铢」：背包里货郎收的东西全卖掉的估价。
 *
 * 与逐格「卖全部」同一张 BUYBACK 表、同一口径（件数非正整数跳过、坏槽位跳过），
 * 不取代真实成交（那要走格子/距离校验）。空/坏背包给 0。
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
