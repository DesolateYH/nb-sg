/**
 * 伤害招式排行（纯派生）。
 *
 * 在 shared/moveCompare.ts 的对比表上做一次排序：只留有每秒伤害的招式，
 * 按每秒伤害从高到低；同速时按等级升序，保证排序结果稳定。
 * 口径与对比表相同（demo 自创，不含暴击与减伤）。
 */
import { moveCompareRows, type MoveCompareRow } from './moveCompare'
import type { ClassId } from './types'

/** 某职业技能栏的伤害招式排行。治疗、增益与未知职业不上榜，未知职业返回空数组 */
export function rankByDps(cls: ClassId): MoveCompareRow[] {
  return moveCompareRows(cls)
    .filter((r) => r.role === '伤害' && r.perSec !== null)
    .sort((a, b) => (b.perSec as number) - (a.perSec as number) || a.level - b.level)
}
