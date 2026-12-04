/**
 * 货郎采购计划：手上的五铢按愿望清单的先后顺序，能买到哪几件。纯函数；不进协议/存档。
 *
 * wuzhuPurchases 只回答「某一样能买几件」；这里回答「一整张清单按顺序买下来会怎样」。
 * 计划调用方：货郎面板的「按清单采购」预览（尚未接线）。只读，不替代 handleShopBuy 的真实扣款。
 */
import { STOCK } from './npc'

export interface BuyLine {
  itemId: string
  /** 货郎售价 */
  price: number
  /** 愿望件数 */
  wanted: number
  /** 按剩余五铢能买到的件数 */
  bought: number
  /** bought × price */
  cost: number
  /** wanted - bought，买不到的件数 */
  short: number
}

export interface BuyPlan {
  lines: BuyLine[]
  spent: number
  leftover: number
}

/**
 * 按清单顺序逐项买：每项买 min(愿望件数, 剩余五铢 ÷ 单价) 件，花掉的从剩余里扣。
 * 清单里货郎不卖的、原型链键、件数非正整数的项直接跳过，不占五铢。
 * 五铢须为非负安全整数，清单须为数组；否则返回 null。
 */
export function buyPlan(
  wuzhu: number,
  wants: readonly { itemId: string; count: number }[],
): BuyPlan | null {
  if (!Number.isSafeInteger(wuzhu) || wuzhu < 0) return null
  if (!Array.isArray(wants)) return null
  let remaining = wuzhu
  const lines: BuyLine[] = []
  for (const w of wants) {
    if (!w || typeof w.itemId !== 'string') continue
    if (!Object.prototype.hasOwnProperty.call(STOCK, w.itemId)) continue
    if (!Number.isSafeInteger(w.count) || w.count <= 0) continue
    const price = STOCK[w.itemId as keyof typeof STOCK]
    if (price === undefined || !Number.isSafeInteger(price) || price <= 0) continue
    const bought = Math.min(w.count, Math.floor(remaining / price))
    const cost = bought * price
    remaining -= cost
    lines.push({ itemId: w.itemId, price, wanted: w.count, bought, cost, short: w.count - bought })
  }
  const spent = wuzhu - remaining
  return { lines, spent, leftover: remaining }
}
