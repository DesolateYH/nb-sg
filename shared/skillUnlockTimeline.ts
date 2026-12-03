/**
 * 技能解锁时间线与学习进度（纯派生）。
 *
 * 技能页的三行摘要：按等级列出每一批解锁的招式、已学招式数、已学协同条数。
 * 招式与协同都从 shared/classes.ts 与 shared/skillSynergy.ts 现算，不另存。
 */
import { MOVES, skillsOf } from './classes'
import { synergyOf, synergyUnlockedOf } from './skillSynergy'
import type { ClassId } from './types'

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)

/** 每个解锁等级一行：「N 级：招式、招式」。未知职业返回空数组 */
export function skillUnlockTimeline(cls: ClassId): string[] {
  if (!hasOwn(MOVES, cls)) return []
  const byLevel = new Map<number, string[]>()
  for (const m of MOVES[cls].moves) {
    const list = byLevel.get(m.level) ?? []
    list.push(m.name)
    byLevel.set(m.level, list)
  }
  return [...byLevel.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([lv, names]) => `${lv} 级：${names.join('、')}`)
}

/** 「已学 X/Y 招」，Y 为该职业技能栏总数。未知职业返回空串 */
export function learnedProgressLine(cls: ClassId, level: number): string {
  if (!hasOwn(MOVES, cls)) return ''
  return `已学 ${skillsOf(cls, level).length}/${MOVES[cls].moves.length} 招`
}

/** 「已学协同 X 条（共 Y 条）」。未知职业返回空串 */
export function synergyCountLine(cls: ClassId, level: number): string {
  if (!hasOwn(MOVES, cls)) return ''
  return `已学协同 ${synergyUnlockedOf(cls, level).length} 条（共 ${synergyOf(cls).length} 条）`
}
