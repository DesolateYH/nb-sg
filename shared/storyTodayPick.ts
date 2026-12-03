/**
 * 今日主线建议：从当前可接的主线里，按天轮换挑一条推荐。纯函数；不进协议/存档。
 *
 * 调用方（计划）：任务栏顶部「今日建议」一行。day 由调用方传入（天序号），模块不读时钟。
 * 可接集合来自 storyQuestGraph.storyNextQuests，不另存；同一天、同一完成集合，结果固定。
 */

import type { StoryQuestId } from './storyQuest'
import { storyNextQuests } from './storyQuestGraph'

/** 今天推荐哪一条可接主线。没有可接任务时返回 null；day 非有限时按第 0 天 */
export function storyTodayPick(completed: unknown, day: number): StoryQuestId | null {
  const next = storyNextQuests(Array.isArray(completed) ? completed : [])
  if (next.length === 0) return null
  const n = next.length
  const d = Number.isFinite(day) ? Math.floor(day) : 0
  return next[((d % n) + n) % n]
}
