/**
 * 章节完成横幅：整章的每一步都完成后，给一行总结。纯函数；不进协议/存档。
 *
 * 调用方（计划）：交差成功、且本章刚好完成时，聊天栏或任务栏弹这一行。
 * 本章总奖励来自 storyChapterReward（即 storyRewardOf 的求和），不另算。
 */

import { storyChapterOf } from './storyQuest'
import { storyChapterOrder } from './storyQuestGraph'
import { storyChapterReward } from './storyQuestReward'

/** 整章完成时返回横幅文案，否则空串。未知章节或坏完成集合也返回空串 */
export function storyChapterBanner(chapter: unknown, completed: unknown): string {
  const ch = storyChapterOf(chapter)
  if (!ch) return ''
  const ids = storyChapterOrder(chapter)
  if (ids.length === 0) return ''
  const done = new Set(Array.isArray(completed) ? completed.filter((v): v is string => typeof v === 'string') : [])
  if (!ids.every((id) => done.has(id))) return ''
  const total = storyChapterReward(chapter)
  return `章节「${ch.name}」已完成 · 本章共得 ${total.wuzhu} 五铢 · ${total.exp} 经验`
}
