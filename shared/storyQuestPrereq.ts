/**
 * 主线任务的前置提示：这一步还差哪几步没完成。纯函数；不进协议/存档。
 *
 * 调用方（计划）：任务栏里点开一条锁定任务时，在任务说明下方显示 storyPrereqHint 那一行，
 * 替代「这条任务不可接」的沉默。依赖关系来自 storyQuestGraph，不在这里另存一份。
 *
 * 规则：任务自己已完成、章首、或前置已全部满足时，都返回空——提示只在「确实还差」时出现。
 */

import { storyQuestOf } from './storyQuest'
import { storyPrerequisitesOf } from './storyQuestGraph'

function completedSet(completed: unknown): Set<string> {
  return new Set(Array.isArray(completed) ? completed.filter((v): v is string => typeof v === 'string') : [])
}

/** 还没完成的前置标题，按依赖声明顺序。未知任务返回空数组 */
export function storyMissingPrereqTitles(id: unknown, completed: unknown): string[] {
  if (!storyQuestOf(id)) return []
  const done = completedSet(completed)
  return storyPrerequisitesOf(id)
    .filter((req) => !done.has(req))
    .map((req) => storyQuestOf(req)?.title ?? '')
    .filter((t) => t.length > 0)
}

/** 一行提示。任务已完成或没有缺的前置时返回空串 */
export function storyPrereqHint(id: unknown, completed: unknown): string {
  if (completedSet(completed).has(id as string)) return ''
  const missing = storyMissingPrereqTitles(id, completed)
  return missing.length === 0 ? '' : `需先完成：${missing.join('、')}`
}
