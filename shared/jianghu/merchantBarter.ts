/**
 * 以物易物 —— 把货郎的收购价当作以物易物的比价，纯派生。
 *
 * 不改 BUYBACK / STOCK 任何权威数值；比价表从 BUYBACK 现算，
 * ⚠ 易物折算系数 demo 自创。不进协议存档，两端现算同值。
 */
import { BUYBACK, STOCK } from '../npc'

/** 比价 = 收购价（同货郎回收口径） */
export const BARTER_RATES: Record<string, number> = (() => {
  const out: Record<string, number> = {}
  for (const item of Object.keys(BUYBACK)) {
    const price = BUYBACK[item as keyof typeof BUYBACK]
    if (typeof price === 'number' && Number.isFinite(price) && price > 0) out[item] = price
  }
  return out
})()

const has = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(BARTER_RATES, v)

/** 某物品 count 件的易物价值，坏输入给 0 */
export function barterValue(item: unknown, count: number): number {
  if (!has(item)) return 0
  if (!Number.isFinite(count) || count < 0 || !Number.isInteger(count)) return 0
  return BARTER_RATES[item] * count
}

/** 两种物品是否都能易物 */
export function barterPossible(a: unknown, b: unknown): boolean {
  return has(a) && has(b)
}

/** 有比价的物品 id（副本） */
export function barterItems(): string[] {
  return Object.keys(BARTER_RATES)
}

/** 一行可读，未知给空串 */
export function barterLine(item: unknown): string {
  if (!has(item)) return ''
  // STOCK 只用于自检易物价不高于售价；这里只读比价展示
  const stockPrice = Object.prototype.hasOwnProperty.call(STOCK, item)
    ? (STOCK as Record<string, number | undefined>)[item] : undefined
  const tag = stockPrice !== undefined ? `（售价 ${stockPrice}）` : ''
  return `${item}：易物 ${BARTER_RATES[item]}${tag}`
}
