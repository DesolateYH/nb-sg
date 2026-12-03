/**
 * 帮会本周任务看板（纯数据，全新帮会玩法的客户端表现层）。
 *
 * 把 `./guildTaskRotation` 的本周任务与 `./guildTasks` 的进度文案拼成看板行。
 * 计数由调用方按任务 id 提供（来自客户端已有的行为计数），两端可共用；
 * 不进协议、不进存档。⚠ 看板文案与「已完成」标记为 demo 自创。
 */
import { weeklyTasks } from './guildTaskRotation'
import { taskSummary, taskProgress } from './guildTasks'

/**
 * 本周每条任务一行。计数按任务 id 读取，只认自有键；非数字计数按 0 计（由
 * taskProgress 负责）。进度达标的行末追加「已完成」。
 * 周序号非法或等级无任务时给空数组。
 */
export function taskBoardLines(
  weekIndex: number,
  guildLevel: number,
  counts: Record<string, number> | null,
): string[] {
  return weeklyTasks(weekIndex, guildLevel).map((t) => {
    const own = counts !== null && typeof counts === 'object'
      && Object.prototype.hasOwnProperty.call(counts, t.id)
    const current = own ? counts[t.id] : 0
    const line = taskSummary(t.id, current)
    const done = taskProgress(t.id, current)?.done === true
    return done ? `${line} · 已完成` : line
  })
}
