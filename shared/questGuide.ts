/**
 * 任务引导：给玩家一句「现在该做什么」。纯函数；不进协议/存档。
 */
import type { AchieveInput } from './achievement'
import { WAYSTATIONS } from './waystation'

/** 与 achievement.ts 的 validInput 同口径的结构校验 */
function validInput(v: unknown): v is AchieveInput {
  if (!v || typeof v !== 'object') return false
  const o = v as Record<string, unknown>
  if (!Number.isFinite(o.level)) return false
  if (!o.stats || typeof o.stats !== 'object' || Array.isArray(o.stats)) return false
  for (const k of ['kills', 'elites', 'deaths', 'bounties'] as const) {
    if (!Number.isFinite((o.stats as Record<string, unknown>)[k])) return false
  }
  if (!Array.isArray(o.visited) && o.visited !== undefined) return false
  return true
}

/**
 * 下一步引导（demo 自创优先级）：
 *  - 没交过悬赏 → 去悬赏牌；
 *  - 交过悬赏但没踏勘完驿站 → 去开地图；
 *  - 都做完了 → 继续刷战绩。
 * 坏输入返回空串。只派生，不进协议/存档。
 */
export function chainHint(v: AchieveInput | null | undefined): string {
  if (!validInput(v)) return ''
  const visited = Array.isArray(v.visited) ? v.visited.length : 0
  if (v.stats.bounties < 1) return '去村西悬赏木牌接一张悬赏'
  if (visited < WAYSTATIONS.length) return '打开地图，去踏勘没去过的驿站'
  return '继续打怪攒战绩，冲更高成就'
}
