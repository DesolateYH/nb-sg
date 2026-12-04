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
    const price = pricedWant(w)
    if (price === null) continue
    const bought = Math.min(w.count, Math.floor(remaining / price))
    const cost = bought * price
    remaining -= cost
    lines.push({ itemId: w.itemId, price, wanted: w.count, bought, cost, short: w.count - bought })
  }
  const spent = wuzhu - remaining
  return { lines, spent, leftover: remaining }
}

/** 清单项的货郎单价：货郎卖、件数为正安全整数才算数，否则 null。buyPlan 与 wishlistGap 共用 */
function pricedWant(w: { itemId: string; count: number }): number | null {
  if (!w || typeof w.itemId !== 'string') return null
  if (!Object.prototype.hasOwnProperty.call(STOCK, w.itemId)) return null
  if (!Number.isSafeInteger(w.count) || w.count <= 0) return null
  const price = STOCK[w.itemId as keyof typeof STOCK]
  if (price === undefined || !Number.isSafeInteger(price) || price <= 0) return null
  return price
}

/**
 * 买齐整张清单还差多少五铢：清单全额（按愿望件数计价）减去手上五铢，够了为 0。
 * 无效项与 buyPlan 同口径跳过；清单总价超出安全整数时夹到上限。
 * 五铢非法或清单不是数组返回 null。
 */
export function wishlistGap(
  wuzhu: number,
  wants: readonly { itemId: string; count: number }[],
): number | null {
  if (!Number.isSafeInteger(wuzhu) || wuzhu < 0) return null
  if (!Array.isArray(wants)) return null
  let total = 0n
  for (const w of wants) {
    const price = pricedWant(w)
    if (price === null) continue
    total += BigInt(price) * BigInt(w.count)
  }
  const max = BigInt(Number.MAX_SAFE_INTEGER)
  return Math.max(0, Number(total > max ? max : total) - wuzhu)
}
