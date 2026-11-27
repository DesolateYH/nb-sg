/**
 * 打造利润：成品回收价 − 配方材料市价。复用 craftGuide 的材料估值口径。
 */
import { BUYBACK } from '../npc'
import { recipeMaterialValue } from '../craftGuide'
import type { Recipe } from '../craft'

export function craftProfit(recipe: unknown): number {
  if (!recipe || typeof recipe !== 'object') return 0
  const out = (recipe as Record<string, unknown>).out
  if (typeof out !== 'string' || !Object.prototype.hasOwnProperty.call(BUYBACK, out)) return 0
  const price = BUYBACK[out as keyof typeof BUYBACK]
  if (typeof price !== 'number' || !Number.isFinite(price)) return 0
  const v = price - recipeMaterialValue(recipe as Recipe)
  return Number.isFinite(v) ? v : 0
}

export function craftProfitText(recipe: unknown): string {
  const p = craftProfit(recipe)
  return `打造预计 ${p} 五铢`
}
