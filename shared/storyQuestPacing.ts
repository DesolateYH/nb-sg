/**
 * 主线耗时估算，给任务栏一个「大概要多久」。纯函数；不进协议/存档。
 *
 * 调用方（计划）：任务栏任务行右侧的小字「约 N 分钟」，以及章节标题旁的「本章还需约 N 分钟」，
 * 帮玩家判断要不要现在去做。
 * ⚠ 单位秒数全是 demo 自创，只反映目标类型与数量的粗略比例，不是实测值。
 */

import { storyQuestOf, type StoryObjectiveType } from './storyQuest'
import { storyChapterOrder } from './storyQuestGraph'

/** 每件/每次的估算秒数（demo 自创）。对话是一次性的，按 need 乘，need 恒为 1 */
const SECONDS_PER_UNIT: Readonly<Record<StoryObjectiveType, number>> = {
  kill: 12,
  collect: 10,
  talk: 20,
  explore: 60,
}

/** 单步估算秒数。未知任务返回 0 */
export function storyEstimateSeconds(id: unknown): number {
  const def = storyQuestOf(id)
  if (!def) return 0
  const { type, need } = def.objective
  if (!Object.prototype.hasOwnProperty.call(SECONDS_PER_UNIT, type)) return 0
  return SECONDS_PER_UNIT[type] * need
}

/** 秒数标签：不足一分钟写秒，否则向上取整到分钟（宁可说多，不说少）。0 或以下为空串 */
export function formatEstimateSeconds(s: number): string {
  if (!(s > 0)) return ''
  return s < 60 ? `约 ${s} 秒` : `约 ${Math.ceil(s / 60)} 分钟`
}

/** 单步标签。未知任务为空串 */
export function storyEstimateLabel(id: unknown): string {
  return formatEstimateSeconds(storyEstimateSeconds(id))
}

/**
 * 章节剩余耗时标签：只合计本章还没完成的步骤。未知章节或整章完成时为空串。
 * completed 为脏数据时按没完成处理（与其它 story 派生函数同一口径）。
 */
export function storyChapterRemainLabel(chapter: unknown, completed: unknown): string {
  const ids = storyChapterOrder(chapter)
  if (ids.length === 0) return ''
  const done = new Set(Array.isArray(completed) ? completed.filter((v): v is string => typeof v === 'string') : [])
  const remain = ids.filter((id) => !done.has(id))
  const sum = remain.reduce((acc, id) => acc + storyEstimateSeconds(id), 0)
  return formatEstimateSeconds(sum)
}
