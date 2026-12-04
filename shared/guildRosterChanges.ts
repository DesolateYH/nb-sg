/**
 * 帮会花名册变动通知（纯数据，全新帮会玩法的客户端表现层）。
 *
 * 比较前后两份花名册快照，给出「加入 / 离开 / 职位变化」的文案行。
 * 净化与排序复用 `./guildRoster` 的 sortMembers，职位名复用 `./guildRoles`；
 * 两端可共用；不进协议、不进存档。快照的新旧由调用方持有。
 */
import { sortMembers, type GuildMember } from './guildRoster'
import { rankName } from './guildRoles'

function rankText(rank: string): string {
  return rankName(rank) || '未知职位'
}

function label(m: GuildMember): string {
  return m.name || m.id
}

/**
 * 变动文案，固定顺序：新加入（按职位排序）→ 离开（按职位排序）→ 职位变化。
 * 任一快照不是数组时没有可比基线，返回空数组，不刷屏也不误报离开。
 */
export function rosterChanges(prev: GuildMember[] | null, next: GuildMember[] | null): string[] {
  if (!Array.isArray(prev) || !Array.isArray(next)) return []
  const before = sortMembers(prev, 'rank')
  const after = sortMembers(next, 'rank')
  const beforeById = new Map<string, GuildMember>()
  for (const m of before) beforeById.set(m.id, m)
  const afterById = new Map<string, GuildMember>()
  for (const m of after) afterById.set(m.id, m)

  // 两侧都按 id 去重（Map 只留一条），同一人重复出现不会重复报告
  const out: string[] = []
  for (const m of afterById.values()) {
    if (!beforeById.has(m.id)) out.push(`${label(m)}加入了帮会`)
  }
  for (const m of beforeById.values()) {
    if (!afterById.has(m.id)) out.push(`${label(m)}离开了帮会`)
  }
  for (const m of afterById.values()) {
    const old = beforeById.get(m.id)
    if (old && old.rank !== m.rank) {
      // 两端都不认识的职位名没有可读的「由 A 变为 B」，只说明已变动
      out.push(
        rankName(old.rank) || rankName(m.rank)
          ? `${label(m)}职位由${rankText(old.rank)}变为${rankText(m.rank)}`
          : `${label(m)}的职位已变动`,
      )
    }
  }
  return out
}
