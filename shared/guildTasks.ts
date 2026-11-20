/**
 * 帮会任务（纯数据，全新帮会玩法）。
 *
 * 两端可共用；不进协议、不进存档。任务进度由已有行为计数（击杀/采集等）现算，
 * 奖励与加成只产出派生值；真实发奖与每日重置归服务端（见 DEFERRED.md）。
 * ⚠ 三条任务的目标/奖励/解锁等级都是 demo 自创——官方无帮会任务表考据。
 */

export interface GuildTask {
  id: string
  name: string
  /** 完成所需的行为计数 */
  target: number
  /** 完成给成员的帮会贡献 */
  contribution: number
  /** 完成给帮会加的资金 */
  funds: number
  /** 解锁所需的帮会等级 */
  minGuildLevel: number
}

/** ⚠ demo 自创：巡逻 / 采集 / 讨伐，难度与奖励递增 */
export const GUILD_TASKS = [
  { id: 'patrol', name: '巡逻巴郡', target: 10, contribution: 20, funds: 500, minGuildLevel: 1 },
  { id: 'gather', name: '采集贡品', target: 5, contribution: 30, funds: 800, minGuildLevel: 2 },
  { id: 'elite', name: '讨伐精英', target: 1, contribution: 50, funds: 1500, minGuildLevel: 3 },
] as const satisfies readonly GuildTask[]

// 建索引，hasOwnProperty 守门挡住 toString/__proto__ 这类原型链键。
const TASK_BY_ID: Record<string, GuildTask> = {}
for (const t of GUILD_TASKS) TASK_BY_ID[t.id] = t

/** 每完成一条任务的全服加成步进与上限。⚠ demo 自创：+0.1 / 条，封顶 1.5 倍 */
export const TASK_BONUS_PER = 0.1
export const TASK_BONUS_CAP = 1.5

/** 按 id 取任务，未知 id / 非字符串 / 原型链键给 null */
export function taskById(id: string): GuildTask | null {
  if (typeof id !== 'string') return null
  if (!Object.prototype.hasOwnProperty.call(TASK_BY_ID, id)) return null
  return TASK_BY_ID[id]
}

export interface TaskProgress {
  cur: number
  target: number
  ratio: number
  done: boolean
}

/** 任务进度：当前计数夹到 [0,target]，比例恒在 [0,1]；未知 id 给 null */
export function taskProgress(id: string, current: number): TaskProgress | null {
  const t = taskById(id)
  if (!t) return null
  const raw = Number.isFinite(current) && current > 0 ? Math.floor(current) : 0
  const cur = Math.min(raw, t.target)
  return { cur, target: t.target, ratio: cur / t.target, done: cur >= t.target }
}

/** 任务奖励。未知 id 给 null */
export function taskReward(id: string): { contribution: number; funds: number } | null {
  const t = taskById(id)
  if (!t) return null
  return { contribution: t.contribution, funds: t.funds }
}

/** 按帮会等级给出已解锁任务；坏等级给空数组，正无穷全解锁 */
export function availableTasks(guildLevel: number): GuildTask[] {
  const lv = guildLevel === Infinity ? Number.MAX_SAFE_INTEGER
    : Number.isFinite(guildLevel) ? Math.floor(guildLevel) : 0
  return GUILD_TASKS.filter((t) => t.minGuildLevel <= lv)
}

/** 每日完成 N 条任务的全服加成倍率。仅非负整数有效，封顶 TASK_BONUS_CAP */
export function dailyTaskBonus(completed: number): number {
  if (!Number.isSafeInteger(completed) || completed < 0) return 1
  return Math.min(1 + TASK_BONUS_PER * completed, TASK_BONUS_CAP)
}

/** 任务一行文案：名字 + 进度 + 奖励。未知 id 给空串 */
export function taskSummary(id: string, current: number): string {
  const t = taskById(id)
  if (!t) return ''
  const p = taskProgress(id, current)!
  return `${t.name} ${p.cur}/${t.target} · 贡献 +${t.contribution} · 资金 +${t.funds}`
}
