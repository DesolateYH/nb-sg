/**
 * 下一步任务提示：复用 questGuide 的成就链引导，坏输入给空串。
 */
import { chainHint } from '../questGuide'
import type { AchieveInput } from '../achievement'

export function questAdvice(v: unknown): string {
  return chainHint(v && typeof v === 'object' ? v as AchieveInput : null)
}
