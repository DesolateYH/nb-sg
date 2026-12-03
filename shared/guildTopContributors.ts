/**
 * 贡献前列（纯派生，帮会页的「贡献榜前几名」）。
 *
 * 排序与名次复用 contributionRank（贡献降序、同分按 id），取前 TOP_CONTRIBUTORS 名，
 * 每人附上 contributionTitle 给的称号。非数组给空数组。不进协议、不进存档。
 * ⚠ 前几名的人数（5）是 demo 自创。
 */
import { contributionTitle } from './guildMemberTitle'
import { contributionRank, type GuildMember } from './guildRoster'

/** 榜单显示前几名。⚠ demo 自创 */
export const TOP_CONTRIBUTORS = 5

export interface TopContributor {
  rank: number
  id: string
  name: string
  contribution: number
  title: string
}

export function topContributors(members: GuildMember[] | null | undefined): TopContributor[] {
  return contributionRank(members ?? null)
    .slice(0, TOP_CONTRIBUTORS)
    .map((r) => ({
      rank: r.rank,
      id: r.id,
      name: r.name,
      contribution: r.contribution,
      title: contributionTitle(r.contribution),
    }))
}
