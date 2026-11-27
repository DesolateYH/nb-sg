/**
 * 技能格读数：名字、解锁级、冷却与蓄气。复用 classes.moveOf。
 */
import { moveOf, isClassId } from '../classes'

export function skillInfoGuide(cls: unknown, slot: unknown) {
  if (!isClassId(cls) || !Number.isInteger(slot) || (slot as number) < 0) return null
  const m = moveOf(cls, slot as number)
  return m ? { name: m.name, level: m.level, cd: m.cd, castTime: m.castTime } : null
}
