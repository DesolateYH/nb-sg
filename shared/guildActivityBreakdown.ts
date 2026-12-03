/**
 * 成员活跃分布（纯派生，花名册顶部的「今日在线几人、许久未来几人」）。
 *
 * 逐人用 memberActivity 判档，四档分别计数；上次露面日未知的单独记入 unknown。
 * 不进协议、不进存档。
 */
import { memberActivity } from './guildMemberActivity'

export interface ActivityBreakdown {
  online: number
  recent: number
  idle: number
  away: number
  unknown: number
}

export function activityBreakdown(
  members: { lastActiveDay: number | null | undefined }[] | null | undefined,
  today: number,
): ActivityBreakdown {
  const out: ActivityBreakdown = { online: 0, recent: 0, idle: 0, away: 0, unknown: 0 }
  if (!Array.isArray(members)) return out
  for (const m of members) {
    const act = typeof m === 'object' && m !== null ? memberActivity(m.lastActiveDay, today) : null
    if (act === null) out.unknown++
    else out[act.level]++
  }
  return out
}
