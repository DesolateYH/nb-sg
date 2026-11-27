/**
 * 强化收益：按当前等级给出属性加成与下一级花费，复用 equipEnhance。
 */
import { enhanceBonus, enhanceCost, ENHANCE_MAX } from '../equipEnhance'
import { ZERO_ATTRS, type Attrs } from '../attrs'

export function enhanceAdvice(base: unknown, level: unknown) {
  const b = base && typeof base === 'object' ? base as Attrs : { ...ZERO_ATTRS }
  const lv = typeof level === 'number' && Number.isFinite(level)
    ? Math.min(ENHANCE_MAX, Math.max(0, Math.floor(level))) : 0
  return { bonus: enhanceBonus(b, lv), cost: enhanceCost(lv) }
}
