/**
 * 人情兑换 —— 攒的人情能换什么、要多少，纯数据。
 *
 * ⚠ 物品与所需人情 demo 自创。不进协议存档。
 */
export const RATES: Record<string, number> = {
  '好货留一件': 5,
  '打造打折': 10,
  '引荐一人': 15,
  '旧道地图': 30,
}

const has = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(RATES, v)
const clean = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0

/** 所需人情，未知给 0 */
export function rateOf(item: unknown): number {
  return has(item) ? RATES[item] : 0
}

/** 可兑换物品 id */
export function rateItems(): string[] {
  return Object.keys(RATES)
}

/** 是否够换 */
export function isExchangeable(item: unknown, favor: number): boolean {
  return has(item) && clean(favor) >= RATES[item]
}

/** 兑换后剩余人情（不够为负），坏输入给 0 */
export function exchange(item: unknown, favor: number): number {
  if (!has(item)) return 0
  if (!Number.isFinite(favor) || favor < 0 || !Number.isInteger(favor)) return 0
  return favor - RATES[item]
}

/** 一行可读，未知给空串 */
export function rateLine(item: unknown): string {
  if (!has(item)) return ''
  return `${item}：需 ${RATES[item]} 人情`
}
