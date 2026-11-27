/**
 * 品质收益：把一份加成按品质倍率放大。未知品质退白装。
 */
import { QUALITY_ORDER, applyQuality, qualityMultiplier, type EquipQuality } from '../equipQuality'
import { ZERO_ATTRS, type Attrs } from '../attrs'

export function qualityAdvice(bonus: unknown, q: unknown) {
  const b = bonus && typeof bonus === 'object' ? bonus as Attrs : { ...ZERO_ATTRS }
  const valid: EquipQuality = typeof q === 'string' && (QUALITY_ORDER as readonly string[]).includes(q)
    ? q as EquipQuality : 'white'
  return { bonus: applyQuality(b, valid), mul: qualityMultiplier(valid) }
}
