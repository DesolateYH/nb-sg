/**
 * 图鉴套装读数：复用 activeSetBonuses，坏装备表退空数组。
 */
import { activeSetBonuses } from '../codexSetBonus'
import type { Equipped } from '../equip'

export function codexSetAdvice(equipped: unknown) {
  if (!equipped || typeof equipped !== 'object') return []
  return activeSetBonuses(equipped as Equipped)
}
