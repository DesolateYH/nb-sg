/**
 * 同物差价：货郎售价 − 回收价，恒非负。未知物品退 0。
 */
import { STOCK, BUYBACK } from '../npc'

export function priceSpread(item: unknown): number {
  if (typeof item !== 'string') return 0
  if (!Object.prototype.hasOwnProperty.call(STOCK, item) || !Object.prototype.hasOwnProperty.call(BUYBACK, item)) return 0
  const s = STOCK[item as keyof typeof STOCK]
  const b = BUYBACK[item as keyof typeof BUYBACK]
  if (typeof s !== 'number' || !Number.isFinite(s) || typeof b !== 'number' || !Number.isFinite(b)) return 0
  return Math.max(0, s - b)
}

export function priceSpreadText(item: unknown): string {
  return `买卖差价 ${priceSpread(item)} 五铢`
}
