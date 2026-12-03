/**
 * 帮会任务每周轮换（纯数据，全新帮会玩法）。
 *
 * 在已解锁的任务池里，按周序号轮转挑出本周的几条任务。两端可共用；
 * 不进协议、不进存档。周序号由服务端或客户端按日历现算即可，两端同值。
 * ⚠ 每周条数是 demo 自创——官方无帮会任务轮换考据。
 */
import { availableTasks, type GuildTask } from './guildTasks'

/** 每周同时开放几条任务。⚠ demo 自创 */
export const ROTATION_SIZE = 2

/**
 * 本周可接任务。从 availableTasks(guildLevel) 里按周序号起跳轮转，
 * 同一周内不重复；可选任务不足 ROTATION_SIZE 时有几条给几条。
 * 周序号非安全非负整数、等级无可用任务时给空数组。
 */
export function weeklyTasks(weekIndex: number, guildLevel: number): GuildTask[] {
  if (!Number.isSafeInteger(weekIndex) || weekIndex < 0) return []
  const pool = availableTasks(guildLevel)
  const n = pool.length
  if (n === 0) return []
  const start = weekIndex % n
  const size = Math.min(ROTATION_SIZE, n)
  const out: GuildTask[] = []
  for (let i = 0; i < size; i++) out.push(pool[(start + i) % n])
  return out
}
