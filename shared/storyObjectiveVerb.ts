/**
 * 主线目标的动词：把「kill / collect / talk / explore」译成任务行里的一个字。纯函数；不进协议/存档。
 *
 * 调用方（计划）：任务行开头的动词，「击杀 竹叶青 2/5」「搭话 邴老四」，让玩家一眼看出要做什么。
 * 动词是简单的中文动作词，属于 demo 文案，待正式审定。
 */

import { storyQuestOf, type StoryObjectiveType } from './storyQuest'

const VERB_OF: Readonly<Record<StoryObjectiveType, string>> = Object.freeze({
  kill: '击杀',
  collect: '收集',
  talk: '搭话',
  explore: '探访',
})

/** 目标类型的动词。未知类型（含原型链键）返回空串 */
export function storyObjectiveVerb(type: unknown): string {
  if (typeof type !== 'string' || !Object.prototype.hasOwnProperty.call(VERB_OF, type)) return ''
  return VERB_OF[type as StoryObjectiveType]
}

/** 某个任务的动词。未知任务返回空串 */
export function storyQuestActionVerb(id: unknown): string {
  const def = storyQuestOf(id)
  return def ? storyObjectiveVerb(def.objective.type) : ''
}
