/**
 * 购买力读数：手上的钱能买几件某样货郎在卖的东西。纯函数；不进协议/存档。
 */
import { STOCK } from './npc'
import type { ItemId } from './types'

/**
 * 现有五铢能买几件某样商品 = floor(五铢 / 单价)。
 *
 * 让「攒的钱够不够再买一瓶药 / 一件装备」变成能读的数。
 * 坏五铢 / 货郎不卖的 / 原型键返回 0；单价非正也返回 0（不会除出无穷）。
 */
export function wuzhuPurchases(wuzhu: number, item: ItemId): number {
  if (!Number.isFinite(wuzhu) || wuzhu < 0) return 0
  if (typeof item !== 'string') return 0
  if (!Object.prototype.hasOwnProperty.call(STOCK, item)) return 0
  const price = STOCK[item]
  if (price === undefined || !Number.isFinite(price) || price <= 0) return 0
  return Math.floor(wuzhu / price)
}
