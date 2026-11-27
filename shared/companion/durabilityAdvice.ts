/**
 * 耐久状态：是否损坏、效果倍率与一行文案。复用 durability 的权威判据。
 */
import { DURABILITY_MAX, isBroken, durabilityEffectMul } from '../durability'

export function durabilityAdvice(current: unknown) {
  const c = typeof current === 'number' && Number.isFinite(current)
    ? Math.max(0, Math.min(DURABILITY_MAX, current)) : 0
  const broken = isBroken(c)
  return {
    current: c,
    broken,
    mul: durabilityEffectMul(c),
    text: broken ? '已损坏，效果减半' : `耐久 ${c}/${DURABILITY_MAX}`,
  }
}
