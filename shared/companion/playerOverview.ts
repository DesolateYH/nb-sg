/**
 * 人物页总览：拼装社交摘要 / 踏勘 / 成就 / 图鉴四行，坏输入退空数组。
 */
import { socialSummaryAdvice } from './socialSummaryAdvice'
import { progressAdvice } from './progressAdvice'
import { achievementAdvice } from './achievementAdvice'
import { codexAdvice } from './codexAdvice'

export function playerOverview(input: unknown): string[] {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return []
  const o = input as Record<string, unknown>
  if (typeof o.level !== 'number' || !Number.isFinite(o.level)) return []
  const lines = [
    socialSummaryAdvice(o.level, o.kills),
    progressAdvice(o.visited).text,
    achievementAdvice(o).text,
    codexAdvice(o).text,
  ]
  return lines.filter((s) => typeof s === 'string' && s.length > 0)
}
