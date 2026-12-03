/**
 * 技能栏冷却列表（纯派生）。
 *
 * 把等级 level 已学的招式（按槽位顺序）与各槽剩余冷却拼成「名字：状态」一行，
 * 供技能页的文字版冷却列表。状态文字来自 shared/skillReadiness.ts。
 * 没有给出冷却的槽位按就绪处理。
 */
import { MOVES, skillsOf } from './classes'
import { cdReadyLabel } from './skillReadiness'
import type { ClassId } from './types'

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)

/** 每个已学槽位一行：「招式名：就绪 或 还剩 X 秒」。未知职业返回空数组 */
export function skillBarReadinessLines(cls: ClassId, level: number, remaining: readonly number[]): string[] {
  if (!hasOwn(MOVES, cls)) return []
  return skillsOf(cls, level).map((m, i) => `${m.name}：${cdReadyLabel(remaining[i] ?? 0)}`)
}
