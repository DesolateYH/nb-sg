/**
 * 下一招解锁提示（纯派生）。
 *
 * 技能页底部一行：离下一招还差几级。招式按等级升序排列（见 shared/classes.ts），
 * 所以取第一个等级高于当前等级的招式即可。等级非法时按 1 级处理，与 skillsOf
 * 的口径一致。
 */
import { MOVES } from './classes'
import type { ClassId } from './types'

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)

/** 下一招的解锁说明。学完全部招式返回「已学全部招式」，未知职业返回空串 */
export function nextUnlockLine(cls: ClassId, level: number): string {
  if (!hasOwn(MOVES, cls)) return ''
  const lv = Number.isFinite(level) ? Math.max(1, level) : 1
  const next = MOVES[cls].moves.find((m) => m.level > lv)
  if (!next) return '已学全部招式'
  return `下一招：${next.name}（${next.level} 级解锁，还差 ${next.level - lv} 级）`
}
