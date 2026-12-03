/**
 * 出招节奏参考（纯派生）。
 *
 * 按一轮时长（冷却 + 蓄气，口径同 shared/moveCompare.ts）把已学的伤害招式
 * 从短到长排一遍：短的那几招先回到可用状态，适合排进循环的前面。
 * 这只是冷却排序的参考，不是输出循环的最优解；同时长的按等级升序。
 */
import { MOVES, skillsOf } from './classes'
import { cycleSecondsOf } from './moveCompare'
import { moveRoleOf } from './moveProfile'
import type { ClassId } from './types'

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)

export interface RotationRow {
  name: string
  cycle: number
}

/** 已学伤害招式按一轮时长升序的原始行。未知职业返回空数组 */
export function rotationRowsOf(cls: ClassId, level: number): RotationRow[] {
  if (!hasOwn(MOVES, cls)) return []
  return skillsOf(cls, level)
    .filter((m) => moveRoleOf(m.spec) === '伤害')
    .map((m) => ({ name: m.name, level: m.level, cycle: cycleSecondsOf(m) }))
    .sort((a, b) => a.cycle - b.cycle || a.level - b.level)
    .map((r) => ({ name: r.name, cycle: r.cycle }))
}

/** 已学伤害招式按一轮时长升序，每招一行「招式：一轮 X 秒」。未知职业返回空数组 */
export function rotationOrderLines(cls: ClassId, level: number): string[] {
  return rotationRowsOf(cls, level).map((r) => `${r.name}：一轮 ${Number(r.cycle.toFixed(2))} 秒`)
}
