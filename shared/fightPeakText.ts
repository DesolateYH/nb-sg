/**
 * 战斗复盘的单次伤害一行文案，与 companion/fightSummaryText 同一句式：
 * 「命中 N 次 · 峰值 X · 均值 Y」。数值全部来自 shared/fightPeak。
 * 计划调用方：战斗结束面板的伤害复盘行，与 fightSummaryText 并排（尚未接线）。纯函数。
 */
import { fightPeak } from './fightPeak'

export function fightPeakText(events: unknown): string {
  const p = fightPeak(events)
  return `命中 ${p.hits} 次 · 峰值 ${p.peak} · 均值 ${p.avg}`
}
