/**
 * 最快与最慢回到可用（纯派生）。
 *
 * 在已学的伤害招式里，找一轮时长（冷却 + 蓄气，口径同 shared/moveCompare.ts）
 * 最短和最长的两招，各写一行。时长相同时取等级较低的那招。
 * 只看伤害招式，治疗与增益不参与比较。
 */
import { rotationRowsOf } from './rotationOrder'
import type { ClassId } from './types'

/** 最快与最慢各一行。没有伤害招式或未知职业返回空数组 */
export function cycleExtremesLines(cls: ClassId, level: number): string[] {
  const rows = rotationRowsOf(cls, level)
  if (rows.length === 0) return []
  const fast = rows[0]
  const slow = rows[rows.length - 1]
  return [
    `最快回到可用：${fast.name}（一轮 ${Number(fast.cycle.toFixed(2))} 秒）`,
    `最慢回到可用：${slow.name}（一轮 ${Number(slow.cycle.toFixed(2))} 秒）`,
  ]
}
