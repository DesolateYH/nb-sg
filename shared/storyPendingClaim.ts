/**
 * 主线待领奖：目标已经做完、奖励还没领的步骤。纯函数；不进协议/存档。
 *
 * 调用方（计划）：任务栏顶部的提醒行，玩家关掉任务栏再回来时仍能看见「还有 N 步奖励待领」。
 * 「目标已完成」与「已领奖」两个集合都来自客户端内存，是外部输入，统一按字符串 id 净化。
 */

import { STORY_QUESTS, type StoryQuestId } from './storyQuest'

function idSet(v: unknown): Set<string> {
  return new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])
}

/** 目标已完成、奖励未领的任务，按 STORY_QUESTS 书写顺序。未知 id 忽略 */
export function storyPendingClaims(objectivesDone: unknown, claimed: unknown): StoryQuestId[] {
  const done = idSet(objectivesDone)
  const got = idSet(claimed)
  return STORY_QUESTS.filter((q) => done.has(q.id) && !got.has(q.id)).map((q) => q.id)
}

/** 提醒一行。没有待领时为空串 */
export function storyPendingClaimLine(objectivesDone: unknown, claimed: unknown): string {
  const n = storyPendingClaims(objectivesDone, claimed).length
  return n === 0 ? '' : `有 ${n} 步奖励待领`
}
