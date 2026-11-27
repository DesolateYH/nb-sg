/**
 * 职业被动读数：当前等级拿到哪条被动与属性加成。复用 classPassive。
 */
import { passiveOf, passiveBonusAt } from '../classPassive'
import { isClassId } from '../classes'
import { ZERO_ATTRS, type Attrs } from '../attrs'

export function passiveGuide(cls: unknown, level: unknown): { passive: ReturnType<typeof passiveOf>; bonus: Attrs } {
  if (!isClassId(cls)) return { passive: null, bonus: { ...ZERO_ATTRS } }
  const lv = typeof level === 'number' && Number.isFinite(level) ? level : 1
  return { passive: passiveOf(cls, lv), bonus: passiveBonusAt(cls, lv) }
}
