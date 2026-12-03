/**
 * 本章还差几步：章节标题旁的计数行。纯函数；不进协议/存档。
 *
 * 调用方（计划）：章节标题右侧，与 storyChapterRemainLabel（剩余耗时）并列显示。
 * 步数只数未完成的步骤，整章完成或未知章节为空串。
 */

import { storyChapterOrder } from './storyQuestGraph'

export function storyChapterLeftLine(chapter: unknown, completed: unknown): string {
  const ids = storyChapterOrder(chapter)
  if (ids.length === 0) return ''
  const done = new Set(Array.isArray(completed) ? completed.filter((v): v is string => typeof v === 'string') : [])
  const left = ids.filter((id) => !done.has(id)).length
  return left === 0 ? '' : `本章还差 ${left} 步`
}
