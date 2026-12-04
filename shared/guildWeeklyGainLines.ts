/**
 * 周增量榜的文字行（纯派生，帮会页小榜的逐行文案）。
 *
 * 每名一行「名次. 名字 +增量」，顺序与输入一致。非法行（名次/名字/增量不合格，
 * 增量须为正整数）跳过；没有任何可展示的行时给一句占位文案。
 * 只拼装 weeklyGainRank 的结果，不进协议、不进存档。计划调用方：帮会页周榜面板。
 */
import type { WeeklyGainRow } from './guildWeeklyGain'

const EMPTY_LINE = '本周暂无新增贡献'

const validRow = (r: unknown): r is WeeklyGainRow => {
  if (typeof r !== 'object' || r === null) return false
  const o = r as Record<string, unknown>
  return (
    typeof o.rank === 'number' &&
    Number.isSafeInteger(o.rank) &&
    typeof o.name === 'string' &&
    typeof o.gain === 'number' &&
    Number.isSafeInteger(o.gain) &&
    o.gain > 0
  )
}

export function weeklyGainLines(rows: WeeklyGainRow[] | null | undefined): string[] {
  if (!Array.isArray(rows)) return [EMPTY_LINE]
  const lines = rows.filter(validRow).map((r) => `${r.rank}. ${r.name} +${r.gain}`)
  return lines.length > 0 ? lines : [EMPTY_LINE]
}
