/**
 * 主线单步的耗时估算，给任务栏一个「大概要多久」。纯函数；不进协议/存档。
 *
 * 调用方（计划）：任务栏任务行右侧的小字「约 N 分钟」，帮玩家判断要不要现在去做。
 * ⚠ 单位秒数全是 demo 自创，只反映目标类型与数量的粗略比例，不是实测值。
 */

import { storyQuestOf, type StoryObjectiveType } from './storyQuest'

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

/** 标签：不足一分钟写秒，否则向上取整到分钟（宁可说多，不说少）。未知任务为空串 */
export function storyEstimateLabel(id: unknown): string {
  const s = storyEstimateSeconds(id)
  if (s <= 0) return ''
  return s < 60 ? `约 ${s} 秒` : `约 ${Math.ceil(s / 60)} 分钟`
}
