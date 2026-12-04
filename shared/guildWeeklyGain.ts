/**
 * 帮会周贡献增量榜（纯派生，帮会页「本周新增贡献」小榜）。
 *
 * 取两次贡献快照（上周末、本周末）的差，按增量降序排前 WEEKLY_GAIN_TOP 名。
 * 规则：
 * - 增量 <= 0 的成员不进榜（持平、减少、离开都不算）；
 * - 上周快照里没有的成员以 0 为基线，增量即其当前贡献；
 * - 同增量按 id 升序，结果稳定；
 * - 非法成员行（id/name 非字符串、贡献非有限或为负）整行跳过，同 id 只认第一条。
 * 不进协议、不进存档。计划调用方：帮会页贡献面板（两份快照由客户端自存）。
 * ⚠ 榜单人数（5）是 demo 自创。
 */
import type { GuildMember } from './guildRoster'

/** 增量榜显示前几名。⚠ demo 自创 */
export const WEEKLY_GAIN_TOP = 5

export interface WeeklyGainRow {
  rank: number
  id: string
  name: string
  gain: number
}

const validMember = (m: unknown): m is GuildMember => {
  if (typeof m !== 'object' || m === null) return false
  const r = m as Record<string, unknown>
  return (
    typeof r.id === 'string' &&
    typeof r.name === 'string' &&
    typeof r.contribution === 'number' &&
    Number.isFinite(r.contribution) &&
    r.contribution >= 0
  )
}

/** 按 id 取第一条合法记录，Map 不受原型链键影响 */
function indexById(members: unknown): Map<string, GuildMember> {
  const out = new Map<string, GuildMember>()
  if (!Array.isArray(members)) return out
  for (const m of members) {
    if (validMember(m) && !out.has(m.id)) out.set(m.id, m)
  }
  return out
}

export function weeklyGainRank(
  prev: GuildMember[] | null | undefined,
  curr: GuildMember[] | null | undefined,
): WeeklyGainRow[] {
  const before = indexById(prev)
  const gains: { id: string; name: string; gain: number }[] = []
  for (const [id, m] of indexById(curr)) {
    const gain = m.contribution - (before.get(id)?.contribution ?? 0)
    if (gain > 0) gains.push({ id, name: m.name, gain })
  }
  gains.sort((a, b) => b.gain - a.gain || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  return gains.slice(0, WEEKLY_GAIN_TOP).map((g, i) => ({ rank: i + 1, ...g }))
}
