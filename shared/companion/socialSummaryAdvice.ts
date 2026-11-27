/**
 * 人物页社交摘要：称号 · 声望一行，复用 socialSummary。
 */
import { summaryText } from '../socialSummary'

export function socialSummaryAdvice(level: unknown, kills: unknown): string {
  const lv = typeof level === 'number' && Number.isFinite(level) ? level : 0
  const k = typeof kills === 'number' && Number.isFinite(kills) && kills > 0 ? kills : 0
  return summaryText(lv, k)
}
