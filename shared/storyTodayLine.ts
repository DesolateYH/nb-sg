/**
 * 今日建议的一行文案：把 storyTodayPick 挑出的任务，连同耗时与奖励写成一句。纯函数；不进协议/存档。
 *
 * 调用方（计划）：任务栏顶部「今日建议」那一行，与 storyPendingClaimLine 并列显示。
 * 耗时来自 storyEstimateLabel，奖励来自 storyRewardText，两者都不在这里重算。
 */

import { storyQuestOf } from './storyQuest'
import { storyEstimateLabel } from './storyQuestPacing'
import { storyRewardText } from './storyQuestReward'
import { storyTodayPick } from './storyTodayPick'

/** 今天推荐的一条主线的文案。没有可接任务时为空串 */
export function storyTodayLine(completed: unknown, day: number): string {
  const id = storyTodayPick(completed, day)
  if (id === null) return ''
  const def = storyQuestOf(id)
  if (!def) return ''
  const parts = [storyEstimateLabel(id), storyRewardText(id)].filter((s) => s.length > 0)
  return `今日建议：${def.title}（${parts.join(' · ')}）`
}
