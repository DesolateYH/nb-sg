/**
 * 主线目标短句：动词 + 目标名 + 需求数，例如「击杀 竹叶青 ×5」「搭话 邴老四」。纯函数；不进协议/存档。
 *
 * 调用方（计划）：任务行第二行的「要做什么」，与 storyProgressBar 的进度条同行显示。
 * 动词来自 storyQuestActionVerb，目标名来自 storyObjectiveTargetName，这里只负责拼接。
 * 对话与探访只需一次，不写数量，避免出现「搭话 邴老四 ×1」这类噪声。
 */

import { storyQuestOf } from './storyQuest'
import { storyQuestActionVerb } from './storyObjectiveVerb'
import { storyObjectiveTargetName } from './storyQuestView'

export function storyObjectiveSentence(id: unknown): string {
  const def = storyQuestOf(id)
  if (!def) return ''
  const verb = storyQuestActionVerb(id)
  const target = storyObjectiveTargetName(id)
  if (verb.length === 0 || target.length === 0) return ''
  const { type, need } = def.objective
  const countable = type === 'kill' || type === 'collect'
  return countable ? `${verb} ${target} ×${need}` : `${verb} ${target}`
}
