/**
 * 称号读数：当前等级正好命中哪一档里程碑。复用 milestoneAt。
 */
import { milestoneAt } from '../milestone'

export function titleAdvice(level: unknown): string {
  if (typeof level !== 'number' || !Number.isFinite(level) || level < 1) return ''
  return milestoneAt(level)?.title ?? ''
}

export function titleAdviceText(level: unknown): string {
  const t = titleAdvice(level)
  return t ? `当前称号：${t}` : '暂无称号'
}
