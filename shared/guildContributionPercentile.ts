/**
 * 成员贡献分位（纯派生，帮会花名册上「我排第几、前几成」的一行）。
 *
 * 名次直接复用 contributionRank（贡献降序、同分按 id），分位 = 名次 / 人数 向上取整到百分比，
 * 用整数运算 ceil(rank*100/total)，避免浮点在整除边界上多进一位。
 * 找不到成员、名单为空或非数组一律给 null。不进协议、不进存档。
 * 计划调用方：帮会花名册的自身行（guildRoster 的 memberRow 旁）。
 */
import { contributionRank, type GuildMember } from './guildRoster'

export interface ContributionPercentile {
  rank: number
  total: number
  /** 前 percent%，取值 1..100 */
  percent: number
}

export function contributionPercentile(
  members: GuildMember[] | null | undefined,
  id: string,
): ContributionPercentile | null {
  if (typeof id !== 'string') return null
  const rows = contributionRank(members ?? null)
  const total = rows.length
  const hit = rows.find((r) => r.id === id)
  if (hit === undefined) return null
  const percent = Math.floor((hit.rank * 100 + total - 1) / total)
  return { rank: hit.rank, total, percent }
}

export function percentileLabel(p: ContributionPercentile | null | undefined): string {
  if (p === null || p === undefined) return ''
  return `第 ${p.rank} 名 · 共 ${p.total} 人 · 前 ${p.percent}%`
}
