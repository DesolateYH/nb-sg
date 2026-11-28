/**
 * 黑市行情 —— 从货郎售价现算黑市价，加一档溢价，纯数据。
 *
 * ⚠ 溢价比例 demo 自创。不改 STOCK，不进协议存档。
 */
import { STOCK } from '../npc'

/** 黑市价 = 官价 × 1.5 + 1（保证高于官价） */
export const BLACK_MARKET: Record<string, number> = (() => {
  const out: Record<string, number> = {}
  for (const item of Object.keys(STOCK)) {
    const price = (STOCK as Record<string, number | undefined>)[item]
    if (typeof price === 'number' && Number.isFinite(price) && price > 0) {
      out[item] = Math.floor(price * 1.5) + 1
    }
  }
  return out
})()

const has = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(BLACK_MARKET, v)

/** 黑市价按件数，坏输入给 0 */
export function blackPrice(item: unknown, count: number): number {
  if (!has(item) || !Number.isFinite(count) || count < 0 || !Number.isInteger(count)) return 0
  return BLACK_MARKET[item] * count
}

/** 黑市价减官价，恒为正 */
export function premiumOf(item: unknown): number {
  if (!has(item)) return 0
  const official = (STOCK as Record<string, number | undefined>)[item]
  if (typeof official !== 'number') return 0
  return BLACK_MARKET[item] - official
}

/** 溢价百分比（整数） */
export function blackPremiumRate(item: unknown): number {
  if (!has(item)) return 0
  const official = (STOCK as Record<string, number | undefined>)[item]
  if (typeof official !== 'number' || official <= 0) return 0
  return Math.floor(premiumOf(item) / official * 100)
}

/** 黑市有货的物品 id（副本） */
export function blackItems(): string[] {
  return Object.keys(BLACK_MARKET)
}

/** 一行可读，未知给空串 */
export function blackLine(item: unknown): string {
  if (!has(item)) return ''
  return `${item}：黑市 ${BLACK_MARKET[item]}（溢价 ${premiumOf(item)}）`
}
