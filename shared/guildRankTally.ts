/**
 * 职位人数统计（纯派生，帮会花名册顶部的「帮主一人、长老两人……」）。
 *
 * 逐人按职位 id 计数，职位名与权重取自 guildRoles；职位非法的成员不计入。
 * 结果按职位权重从高到低排。非数组给空数组。不进协议、不进存档。
 */
import { GUILD_RANKS, rankName, rankPower } from './guildRoles'
import type { GuildMember } from './guildRoster'

export interface RankTallyRow {
  id: string
  name: string
  count: number
}

export function rankTally(members: GuildMember[] | null | undefined): RankTallyRow[] {
  if (!Array.isArray(members)) return []
  const counts = new Map<string, number>()
  for (const m of members) {
    if (typeof m !== 'object' || m === null) continue
    if (rankPower(m.rank) < 0) continue
    counts.set(m.rank, (counts.get(m.rank) ?? 0) + 1)
  }
  return [...GUILD_RANKS]
    .sort((a, b) => b.power - a.power)
    .filter((r) => counts.has(r.id))
    .map((r) => ({ id: r.id, name: rankName(r.id), count: counts.get(r.id)! }))
}
