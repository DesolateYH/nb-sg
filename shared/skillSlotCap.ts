/**
 * 技能栏槽位占用说明（纯派生）。
 *
 * 一个职业的技能栏总招式数是固定的（见 shared/classes.ts），协议层的槽位上限
 * MAX_SKILL_SLOTS 则是所有职业共用的。这里写出「该职业用了几槽、上限多少」，
 * 招式数达到上限时注明已满。数字都是现算的，不另存。
 */
import { MOVES } from './classes'
import { MAX_SKILL_SLOTS } from './constants'
import type { ClassId } from './types'

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)

/** 「技能 N/上限 槽」，满槽时加「（已满）」。未知职业返回空串 */
export function skillSlotCapLine(cls: ClassId): string {
  if (!hasOwn(MOVES, cls)) return ''
  const used = MOVES[cls].moves.length
  const tail = used >= MAX_SKILL_SLOTS ? '（已满）' : ''
  return `技能 ${used}/${MAX_SKILL_SLOTS} 槽${tail}`
}
