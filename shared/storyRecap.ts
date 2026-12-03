/**
 * 主线前情提要：已完成的步骤，按故事顺序列出章节、标题与接任务时的第一句旁白。纯函数；不进协议/存档。
 *
 * 调用方（计划）：任务栏「前情」页，玩家隔了几天再回来时先看这一页接上剧情。
 * 顺序取 storyChainOrder（故事顺序），不是完成的先后；完成集合按外部输入净化。
 */

import { storyChapterOf, storyQuestOf, type StoryQuestId } from './storyQuest'
import { storyChainOrder } from './storyQuestGraph'

export interface StoryRecapEntry {
  id: StoryQuestId
  /** 所在章节的名字 */
  chapter: string
  title: string
  /** 接任务时旁白的第一句，前情页只放一句，完整旁白留给任务本身 */
  line: string
}

export function storyRecap(completed: unknown): StoryRecapEntry[] {
  const done = new Set(
    Array.isArray(completed) ? completed.filter((v): v is string => typeof v === 'string') : [],
  )
  const out: StoryRecapEntry[] = []
  for (const id of storyChainOrder()) {
    if (!done.has(id)) continue
    const def = storyQuestOf(id)
    if (!def) continue
    out.push({
      id,
      chapter: storyChapterOf(def.chapter)?.name ?? '',
      title: def.title,
      line: def.lines[0] ?? '',
    })
  }
  return out
}
