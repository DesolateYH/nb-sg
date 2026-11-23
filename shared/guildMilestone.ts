/**
 * 帮会里程碑（纯数据，复用成就通道）。
 *
 * 与 `shared/achievement.ts` 同一套思路：判据全部来自帮会已有读数
 * （等级、资金、去重成员数、任务完成数），纯函数、两端可共用，
 * 不进协议、不进存档。⚠ 门槛全是 demo 自创。
 */
import type { GuildMember } from './guildRoster'

export interface GuildMilestoneInput {
  level: number
  funds: number
  members: GuildMember[] | null
  tasksDone: number
}

export interface GuildMilestone {
  id: string
  name: string
  desc: string
  /** 当前进度与目标；已达成时 got >= need */
  progress: (v: GuildMilestoneInput) => { got: number; need: number }
}

/**
 * 计数净化：只认安全正整数，NaN / 无穷 / 负数 / 小数一律归零。
 * 比 achievement 的 cleanCount 更严（那里小数取下整）：这里的小数件数是脏数据，
 * 不该被悄悄抹成一条假进度。
 */
const cleanCount = (v: number) => (Number.isSafeInteger(v) && v > 0 ? v : 0)

/** 去重成员数：重复 id 只算一个人，无 id 对象不算 */
function memberCount(v: GuildMilestoneInput): number {
  const rows: readonly unknown[] = Array.isArray(v.members) ? v.members : []
  const ids = new Set<string>()
  for (const m of rows) {
    if (m && typeof m === 'object' && typeof (m as GuildMember).id === 'string' && (m as GuildMember).id.length > 0) {
      ids.add((m as GuildMember).id)
    }
  }
  return ids.size
}

/** ⚠ demo 自创：立帮 / 两档资金 / 两档人数 / 一档任务，共六条 */
export const GUILD_MILESTONES: GuildMilestone[] = [
  { id: 'founded', name: '立帮', desc: '创建或加入帮会', progress: (v) => ({ got: cleanCount(v.level) > 0 ? 1 : 0, need: 1 }) },
  { id: 'funds2000', name: '聚财', desc: '帮会资金达到 2000', progress: (v) => ({ got: cleanCount(v.funds), need: 2000 }) },
  { id: 'funds15000', name: '巨富', desc: '帮会资金达到 15000', progress: (v) => ({ got: cleanCount(v.funds), need: 15000 }) },
  { id: 'members10', name: '十人众', desc: '帮会成员达到 10 人', progress: (v) => ({ got: memberCount(v), need: 10 }) },
  { id: 'members30', name: '三十众', desc: '帮会成员达到 30 人', progress: (v) => ({ got: memberCount(v), need: 30 }) },
  { id: 'tasks10', name: '勤务', desc: '累计完成 10 条帮会任务', progress: (v) => ({ got: cleanCount(v.tasksDone), need: 10 }) },
]

const BY_ID: Record<string, GuildMilestone> = {}
for (const m of GUILD_MILESTONES) BY_ID[m.id] = m

/** 按 id 取里程碑，未知 / 原型链键给 null */
export function milestoneById(id: string): GuildMilestone | null {
  if (typeof id !== 'string') return null
  if (!Object.prototype.hasOwnProperty.call(BY_ID, id)) return null
  return BY_ID[id]
}

/** 进度比例 0..1。need<=0 视为已达成（比例 1）；got 坏值按 0 */
export function milestoneRatio(got: number, need: number): number {
  if (!Number.isFinite(got) || got <= 0) return 0
  if (!Number.isFinite(need) || need <= 0) return 1
  return Math.min(1, got / need)
}

const EMPTY: GuildMilestoneInput = { level: 0, funds: 0, members: [], tasksDone: 0 }

export interface MilestoneRow {
  id: string
  name: string
  desc: string
  got: number
  need: number
  done: boolean
  ratio: number
}

/** 完整进度列表。空/坏输入给全零进度，不抛错 */
export function milestoneProgressList(input: GuildMilestoneInput | null): MilestoneRow[] {
  const v = (input && typeof input === 'object') ? input : EMPTY
  return GUILD_MILESTONES.map((m) => {
    const { got, need } = m.progress(v)
    return {
      id: m.id, name: m.name, desc: m.desc,
      got, need, done: got >= need, ratio: milestoneRatio(got, need),
    }
  })
}

/** 里程碑摘要：已达成数 / 总数与可读文案 */
export function guildMilestoneSummary(input: GuildMilestoneInput | null): {
  done: number
  total: number
  text: string
} {
  const rows = milestoneProgressList(input)
  const done = rows.filter((r) => r.done).length
  return { done, total: rows.length, text: `帮会里程碑 ${done}/${rows.length}` }
}
