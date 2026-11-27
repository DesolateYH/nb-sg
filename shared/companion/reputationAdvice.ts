/**
 * 声望读数：当前称号与下一档还差几级，复用 socialStanding。
 */
import { standingTitle, standingProgress } from '../socialStanding'

export function reputationAdvice(level: unknown) {
  const lv = typeof level === 'number' && Number.isFinite(level) ? level : 0
  return { title: standingTitle(lv), next: standingProgress(lv) }
}
