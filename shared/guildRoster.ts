/**
 * 帮会成员列表（纯数据，全新帮会玩法）。
 *
 * 复用 `./guildRoles` 的职位权力与显示名；两端可共用；不进协议、不进存档。
 * 成员数据来自客户端已有的 PlayerNet 快照（id/名字/等级/在线），
 * 贡献与职位是帮会派生读数；真实存库归服务端（见 DEFERRED.md）。
 */
import { rankPower, rankName } from './guildRoles'

export interface GuildMember {
  id: string
  name: string
  /** 职位 id，见 guildRoles 的 GUILD_RANKS */
  rank: string
  level: number
  contribution: number
  online: boolean
}

export type RosterSortMode = 'rank' | 'level' | 'contribution'

/** 净化一条成员记录；无 id 对象视为无效丢弃，坏字段退化到安全默认值 */
function sanitize(m: GuildMember): GuildMember | null {
  if (!m || typeof m !== 'object') return null
  if (typeof m.id !== 'string' || m.id.length === 0) return null
  return {
    id: m.id,
    name: typeof m.name === 'string' ? m.name : '',
    rank: typeof m.rank === 'string' ? m.rank : 'member',
    level: Number.isSafeInteger(m.level) && m.level >= 1 ? m.level : 1,
    contribution: Number.isSafeInteger(m.contribution) && m.contribution >= 0 ? m.contribution : 0,
    online: m.online === true,
  }
}

const byId = (a: GuildMember, b: GuildMember) => a.id.localeCompare(b.id)

/**
 * 按指定模式排序，返回新数组（不改入参）。
 * 同分时用 id 字典序打破平局，保证顺序稳定、不随原始数组顺序漂移。
 * 未知模式按职位处理。
 */
export function sortMembers(members: GuildMember[] | null, mode: RosterSortMode): GuildMember[] {
  if (!Array.isArray(members)) return []
  const rows = members.map(sanitize).filter((m): m is GuildMember => m !== null)
  if (mode === 'level') rows.sort((a, b) => b.level - a.level || byId(a, b))
  else if (mode === 'contribution') rows.sort((a, b) => b.contribution - a.contribution || byId(a, b))
  else rows.sort((a, b) => rankPower(b.rank) - rankPower(a.rank) || b.contribution - a.contribution || byId(a, b))
  return rows
}

/** 成员一行文案：名字（职位）Lv.N 贡献M 在线/离线 */
export function memberRow(member: GuildMember): string {
  const m = sanitize(member) ?? {
    id: '', name: '', rank: 'member', level: 1, contribution: 0, online: false,
  }
  return `${m.name}（${rankName(m.rank)}）Lv.${m.level} 贡献${m.contribution} ${m.online ? '在线' : '离线'}`
}

export interface RosterSummary {
  total: number
  online: number
  contribution: number
  leader: string
}

/** 花名册摘要：总人数 / 在线数 / 总贡献 / 帮主名；空表给全零 */
export function rosterSummary(members: GuildMember[] | null): RosterSummary {
  if (!Array.isArray(members)) return { total: 0, online: 0, contribution: 0, leader: '' }
  const rows = members.map(sanitize).filter((m): m is GuildMember => m !== null)
  const leader = rows.find((m) => m.rank === 'leader')
  return {
    total: rows.length,
    online: rows.filter((m) => m.online).length,
    contribution: rows.reduce((s, m) => s + m.contribution, 0),
    leader: leader ? leader.name : '',
  }
}

export interface ContributionRow {
  id: string
  name: string
  contribution: number
  rank: number
}

/** 贡献榜：按贡献降序给 1 起名次，同分按 id 稳定打破 */
export function contributionRank(members: GuildMember[] | null): ContributionRow[] {
  if (!Array.isArray(members)) return []
  const rows = members.map(sanitize).filter((m): m is GuildMember => m !== null)
  rows.sort((a, b) => b.contribution - a.contribution || byId(a, b))
  return rows.map((m, i) => ({ id: m.id, name: m.name, contribution: m.contribution, rank: i + 1 }))
}
