/**
 * 已通章节：整章每一步都完成的章节，按章节顺序。纯函数；不进协议/存档。
 *
 * 调用方（计划）：任务栏总览页的「已通 N/3 章」一行，以及章节列表里已通章节的标记。
 * 章节数来自 STORY_CHAPTERS，不写死；完成集合按外部输入净化。
 */

import { STORY_CHAPTERS, type StoryChapterId } from './storyQuest'
import { storyChapterOrder } from './storyQuestGraph'

/** 整章都完成的章节 id，按 STORY_CHAPTERS 顺序 */
export function storyChaptersFinished(completed: unknown): StoryChapterId[] {
  const done = new Set(
    Array.isArray(completed) ? completed.filter((v): v is string => typeof v === 'string') : [],
  )
  return STORY_CHAPTERS.filter((ch) => {
    const ids = storyChapterOrder(ch.id)
    return ids.length > 0 && ids.every((id) => done.has(id))
  }).map((ch) => ch.id)
}

/** 总览一行：已通 N/总章数 章 */
export function storyChaptersLine(completed: unknown): string {
  return `已通 ${storyChaptersFinished(completed).length}/${STORY_CHAPTERS.length} 章`
}
