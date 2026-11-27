/**
 * 属性面板读数：HP / 普攻间隔 / 物理与法术伤害基数。全部复用 classes 的权威派生。
 */
import { maxHpFor, attackCdFor, powerFor, isClassId } from '../classes'
import type { Attrs } from '../attrs'

export interface StatBreakdown { hp: number; cd: number; phys: number; magic: number }

/** 未知职业退全零；坏 bonus 当无加成 */
export function statBreakdown(cls: unknown, level: unknown, bonus: unknown): StatBreakdown {
  if (!isClassId(cls)) return { hp: 0, cd: 0, phys: 0, magic: 0 }
  const lv = Number.isFinite(level as number) ? (level as number) : 1
  const b = bonus && typeof bonus === 'object' ? bonus as Attrs : undefined
  return {
    hp: maxHpFor(cls, lv, b),
    cd: attackCdFor(cls, lv, b),
    phys: powerFor(cls, lv, 'phys', b),
    magic: powerFor(cls, lv, 'magic', b),
  }
}
