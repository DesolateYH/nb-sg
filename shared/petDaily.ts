/**
 * 主人与宠物的每日协作任务：每天固定三条，三条全完成发一次亲密度奖励。
 *
 * 任务池、目标数与奖励全部是 **demo 自创**——官方没有宠物日常。
 * 任务由日序号现算（轮换取三条，相邻两天组合不同），进度由调用方传入的
 * 当日计数现算，不另存状态；不进协议、不进存档。
 * 计划调用方：宠物面板的「今日协作」区块与战斗/喂食结算处的计数（尚未接线）。
 */

const DAY_MS = 86400000

/** 每天给出的任务条数。demo 自创 */
export const PET_DAILY_TASK_COUNT = 3

/** 三条全部完成时发放的亲密度奖励。demo 自创 */
export const PET_DAILY_BONUS = 15

export interface PetDailyTaskDef {
  readonly key: string
  readonly name: string
  readonly target: number
}

/** 任务池，按固定顺序轮换。demo 自创 */
const POOL: readonly PetDailyTaskDef[] = Object.freeze([
  Object.freeze({ key: 'feed', name: '喂食一次', target: 1 }),
  Object.freeze({ key: 'summon', name: '带它出战一次', target: 1 }),
  Object.freeze({ key: 'kill', name: '与它一同击败 5 只怪', target: 5 }),
  Object.freeze({ key: 'rest', name: '让它休息一次', target: 1 }),
])

/** 日序号：按 UTC 日切；非有限、非数字或负值一律按第 0 天 */
export function petDayIndex(ms: unknown): number {
  if (typeof ms !== 'number' || !Number.isFinite(ms) || ms < 0) return 0
  return Math.floor(ms / DAY_MS)
}

function safeDay(day: unknown): number {
  if (typeof day !== 'number' || !Number.isFinite(day) || day < 0) return 0
  return Math.floor(day)
}

/** 当天的三条任务。日序号非法时按第 0 天 */
export function petDailyTasks(day: unknown): PetDailyTaskDef[] {
  const start = safeDay(day) % POOL.length
  const out: PetDailyTaskDef[] = []
  for (let i = 0; i < PET_DAILY_TASK_COUNT; i++) {
    out.push(POOL[(start + i) % POOL.length])
  }
  return out
}

export interface PetDailyRow extends PetDailyTaskDef {
  /** 封顶在目标数的完成度 */
  readonly done: number
  readonly complete: boolean
}

export interface PetDailyProgress {
  readonly rows: readonly PetDailyRow[]
  readonly allDone: boolean
  readonly bonus: number
}

/** 计数净化：非有限、负数与非数字按 0，小数向下取整 */
function countOf(counters: unknown, key: string): number {
  if (typeof counters !== 'object' || counters === null) return 0
  if (!Object.prototype.hasOwnProperty.call(counters, key)) return 0
  const v = (counters as Record<string, unknown>)[key]
  if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) return 0
  return Math.floor(v)
}

/** 当天进度。counters 为 { 任务 key: 当日累计次数 } */
export function petDailyProgress(day: unknown, counters: unknown): PetDailyProgress {
  const rows: PetDailyRow[] = petDailyTasks(day).map((t) => {
    const done = Math.min(t.target, countOf(counters, t.key))
    return { ...t, done, complete: done >= t.target }
  })
  const allDone = rows.every((r) => r.complete)
  return { rows, allDone, bonus: allDone ? PET_DAILY_BONUS : 0 }
}
