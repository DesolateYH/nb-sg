/**
 * 主线任务的视图派生。纯函数；不进协议/存档。
 *
 * 把章节表、任务表、状态机、奖励文案拼成 UI 直接能画的几行数据：章节列表
 * （含完成数与状态）、任务行（含进度文本）、剧情对白、目标名、任务摘要。
 * 所有名字都从既有表查（怪/道具/NPC/驿站），只认自有属性；查不到给空串，
 * 不把原型链上的函数名画到玩家眼前。
 */

import { ITEMS } from './items'
import { MOBS } from './mobs'
import { NPCS } from './npc'
import { WAYSTATIONS } from './waystation'
import { STORY_CHAPTERS, STORY_QUESTS, storyQuestOf, type StoryChapterDef } from './storyQuest'
import { storyChapterOrder } from './storyQuestGraph'
import { storyQuestProgress, type StoryProgressInput } from './storyQuestProgress'
import { storyRewardText } from './storyQuestReward'
import { storyStatesFor, type StoryQuestStatus } from './storyQuestState'

export interface StoryChapterRow {
  chapter: StoryChapterDef
  done: number
  total: number
  status: 'done' | 'active' | 'locked'
}

export interface StoryQuestRow {
  id: string
  title: string
  status: StoryQuestStatus
  got: number
  need: number
  progressText: string
}

/** 章节列表，按 order 升序。done 数看已领奖，status 看是否全通/已解锁 */
export function storyChapterRows(
  claimed: readonly unknown[], input: StoryProgressInput | unknown,
): StoryChapterRow[] {
  const rows = storyStatesFor(claimed, input)
  return [...STORY_CHAPTERS].sort((a, b) => a.order - b.order).map((chapter) => {
    const ids = new Set(storyChapterOrder(chapter.id))
    const own = rows.filter((r) => r.id !== null && ids.has(r.id))
    const done = own.filter((r) => r.status === 'done').length
    const unlocked = own.some((r) => r.status !== 'locked')
    return {
      chapter,
      done,
      total: own.length,
      status: done === own.length ? 'done' : (unlocked ? 'active' : 'locked'),
    }
  })
}

/** 某章的任务行，按故事拓扑序。未知章节/坏输入返回空数组 */
export function storyQuestRows(
  chapter: unknown, claimed: readonly unknown[], input: StoryProgressInput | unknown,
): StoryQuestRow[] {
  if (typeof chapter !== 'string') return []
  const ids = new Set(storyChapterOrder(chapter))
  if (ids.size === 0) return []
  const rows = storyStatesFor(claimed, input)
  return storyChapterOrder(chapter).map((id) => {
    const def = storyQuestOf(id)!
    const p = storyQuestProgress(id, input)
    const status = rows.find((r) => r.id === id)?.status ?? 'locked'
    return {
      id, title: def.title, status,
      got: p.got, need: p.need,
      progressText: `${p.got}/${p.need}`,
    }
  })
}

/** 对白副本。未知任务返回空数组；改返回值不会改到任务表 */
export function storyDialogueOf(id: unknown): string[] {
  const def = storyQuestOf(id)
  return def ? [...def.lines] : []
}

/** 目标对象叫什么。四类各查各的表，只认自有属性 */
export function storyObjectiveTargetName(id: unknown): string {
  const def = storyQuestOf(id)
  if (!def) return ''
  const { type, target } = def.objective
  const find = (table: object): string => {
    if (!Object.prototype.hasOwnProperty.call(table, target)) return ''
    const row = (table as Record<string, { name?: string } | undefined>)[target]
    return row?.name ?? ''
  }
  switch (type) {
    case 'kill': return find(MOBS)
    case 'collect': return find(ITEMS)
    case 'talk': return NPCS.find((n) => n.id === target)?.name ?? ''
    case 'explore': return WAYSTATIONS.find((w) => w.id === target)?.name ?? ''
    default: return ''
  }
}

/** 任务摘要一行：标题 · 目标名 · 奖励。未知任务返回空串 */
export function storyQuestSummary(id: unknown): string {
  const def = storyQuestOf(id)
  if (!def) return ''
  const target = storyObjectiveTargetName(id)
  const reward = storyRewardText(id)
  return [def.title, target, reward].filter((s) => s.length > 0).join(' · ')
}
