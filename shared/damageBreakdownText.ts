/**
 * 伤害构成的一行文案，如「甲 83% · 乙 16%」，只列占比最高的前三个来源。
 *
 * 数据与排序来自 shared/damageBreakdown，本模块只负责截取与拼接。
 * 没有任何有效伤害时写「暂无伤害」。
 * 计划调用方：战斗结束面板的伤害构成行，与 fightPeakText 并排（尚未接线）。纯函数。
 */
import { damageBreakdown } from './damageBreakdown'

/** 文案里最多列出的来源数（展示口径，demo 自创） */
const TOP_N = 3

export function damageBreakdownText(rows: unknown): string {
  const top = damageBreakdown(rows).slice(0, TOP_N)
  if (top.length === 0) return '暂无伤害'
  return top.map((r) => `${r.name} ${r.pct}%`).join(' · ')
}
