/**
 * 久未露面成员（纯派生，帮主巡视花名册时用）。
 *
 * 复用 memberActivity 判定「久未露面」档（离线超过 ACTIVE_IDLE_DAYS 天），
 * 按离线天数从多到少排，同天数按 id 升序，保证两端顺序一致。上次露面日非法的跳过。
 * 只列出名单，不做任何踢人动作。不进协议、不进存档。
 */
import { memberActivity } from './guildMemberActivity'

export interface AwayMemberInput {
  id: string
  name: string
  lastActiveDay: number | null | undefined
}

export interface AwayMember {
  id: string
  name: string
  daysAgo: number
}

export function awayMembers(
  members: AwayMemberInput[] | null | undefined,
  today: number,
): AwayMember[] {
  if (!Array.isArray(members)) return []
  const out: AwayMember[] = []
  for (const m of members) {
    if (typeof m !== 'object' || m === null) continue
    const act = memberActivity(m.lastActiveDay, today)
    if (act === null || act.level !== 'away') continue
    out.push({ id: m.id, name: m.name, daysAgo: act.daysAgo })
  }
  out.sort((a, b) => b.daysAgo - a.daysAgo || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  return out
}
