/**
 * 帮会任务完成历史（纯派生，任务板上每条任务旁的「做过几次」）。
 *
 * 给一条任务 id 与完成记录列表，统计总次数、最近完成日、近七日（含今天）次数。
 * 今天之后的记录与非法条目不计入。不进协议、不进存档；记录来源由调用方给出。
 * ⚠ 「近七日」窗口长度是 demo 自创。
 */

export interface TaskDoneEntry {
  taskId: string
  day: number
}

export interface TaskHistory {
  total: number
  lastDay: number | null
  thisWeek: number
}

/** 近期窗口：含今天在内的天数。⚠ demo 自创 */
const WEEK_DAYS = 7

export function taskHistoryOf(
  entries: TaskDoneEntry[] | null | undefined,
  taskId: string,
  today: number,
): TaskHistory {
  const out: TaskHistory = { total: 0, lastDay: null, thisWeek: 0 }
  if (!Array.isArray(entries) || !Number.isSafeInteger(today)) return out
  for (const e of entries) {
    if (typeof e !== 'object' || e === null) continue
    if (e.taskId !== taskId || !Number.isSafeInteger(e.day) || e.day > today) continue
    out.total++
    if (out.lastDay === null || e.day > out.lastDay) out.lastDay = e.day
    if (e.day > today - WEEK_DAYS) out.thisWeek++
  }
  return out
}
