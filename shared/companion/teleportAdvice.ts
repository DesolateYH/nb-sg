/**
 * 回城符购买建议：按货郎售价与当前五铢判断买不买得起。
 */
import { STOCK } from '../npc'

export function teleportAdvice(money: unknown) {
  const cost = STOCK.huichengfu
  const m = typeof money === 'number' && Number.isFinite(money) && money >= 0 ? money : 0
  return { cost, canScroll: m >= cost, remain: Math.max(0, m - cost) }
}
