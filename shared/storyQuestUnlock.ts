/**
 * 主线解锁通知：完成某一步之后，哪些后续任务因它而刚刚可接。纯函数；不进协议/存档。
 *
 * 调用方（计划）：客户端在收到「交差成功」后，用刚完成的任务 id 与当前完成集合算一次，
 * 把 storyUnlockNoticeLines 的每一行作为一条系统提示显示。只看「刚解锁」，不重复提示旧任务。
 * 判据复用 storyQuestGraph 的 storyUnlocked，不另写一套依赖判断。
 */

import { STORY_QUESTS, storyQuestOf, type StoryQuestId } from './storyQuest'
import { storyUnlocked } from './storyQuestGraph'

function completedSet(completed: unknown): Set<string> {
  return new Set(Array.isArray(completed) ? completed.filter((v): v is string => typeof v === 'string') : [])
}

/**
 * 因 justCompleted 而新解锁的任务，按书写顺序。
 * 刚完成的任务必须已在完成集合里；否则视为「还没完成」，不解锁任何东西。
 * 只返回仍未完成、且现在所有前置都满足、且依赖里确实含 justCompleted 的任务。
 */
export function storyNewlyUnlocked(justCompleted: unknown, completed: unknown): StoryQuestId[] {
  if (!storyQuestOf(justCompleted)) return []
  const done = completedSet(completed)
  if (!done.has(justCompleted as string)) return []
  const list = [...done]
  return STORY_QUESTS.filter(
    (q) => (q.requires as readonly unknown[]).includes(justCompleted)
      && !done.has(q.id)
      && storyUnlocked(q.id, list),
  ).map((q) => q.id)
}

/** 通知文案，一行一条。没有新解锁时返回空数组 */
export function storyUnlockNoticeLines(justCompleted: unknown, completed: unknown): string[] {
  return storyNewlyUnlocked(justCompleted, completed).map((id) => `可接新任务：${storyQuestOf(id)?.title ?? ''}`)
}
