/**
 * 进入新章节提示：一次完成之后，若解锁的任务属于另一章，给出「进入新章节」一行。纯函数；不进协议/存档。
 *
 * 调用方（计划）：与 storyUnlockNoticeLines 同一时机，在交差成功后紧接着显示，
 * 章节切换时比单条「可接新任务」更醒目。解锁判据复用 storyNewlyUnlocked。
 */

import { storyChapterOf, storyQuestOf } from './storyQuest'
import { storyNewlyUnlocked } from './storyQuestUnlock'

/** 刚完成的任务解锁了另一章的任务时返回一行，否则空串 */
export function storyChapterEntryLine(justCompleted: unknown, completed: unknown): string {
  const from = storyQuestOf(justCompleted)
  if (!from) return ''
  const next = storyNewlyUnlocked(justCompleted, completed)
    .map((id) => storyQuestOf(id))
    .find((def) => def !== null && def.chapter !== from.chapter)
  if (!next) return ''
  const ch = storyChapterOf(next.chapter)
  return ch ? `进入新章节「${ch.name}」` : ''
}
