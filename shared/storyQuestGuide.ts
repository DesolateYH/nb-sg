/**
 * 主线引导提示。纯函数；不进协议/存档。
 *
 * questGuide.ts 的 chainHint 说的是「没主线时该干什么」，这一层补上主线：
 * 它从状态机里挑出**当前该做的那一步**——优先回去领已经做满的奖，其次
 * 推进中的那一步（带上 3/5 这样的进度），再其次刚解锁的那一步。
 * 全通之后返回空串，由现有引导通道兜底（见 storyHintWithFallback），
 * 这样「主线做完了继续干嘛」那句话不用在这里重写一遍。
 *
 * 所有句子都从任务定义的 hint / 章节名 / 状态派生，不在这一层另写一套文案——
 * 加一个任务只改 storyQuest.ts 的表，引导自动跟上。
 */

import { STORY_QUESTS, storyChapterOf, storyQuestOf } from './storyQuest'
import { storyQuestProgress, type StoryProgressInput } from './storyQuestProgress'
import { storyStatesFor } from './storyQuestState'

/** 当前主线该做的一步；全通返回空串 */
export function storyHint(
  claimed: readonly unknown[], input: StoryProgressInput | unknown,
): string {
  const rows = storyStatesFor(claimed, input)
  // ready 优先：做满了却还在打怪，是最容易浪费时间的状态
  const pick = rows.find((r) => r.status === 'ready')
    ?? rows.find((r) => r.status === 'active')
    ?? rows.find((r) => r.status === 'available')
  if (!pick || pick.id === null || pick.status === 'done') return ''
  const def = storyQuestOf(pick.id)
  if (!def) return ''
  const chapter = storyChapterOf(def.chapter)
  const prefix = `主线${chapter ? `·${chapter.name}` : ''}`
  if (pick.status === 'ready') return `${prefix}：${def.title}目标已达成，回去领奖`
  const p = storyQuestProgress(def.id, input)
  if (pick.status === 'active') {
    return `${prefix}：${def.title}${def.hint}（${p.got}/${p.need}）`
  }
  return `${prefix}：${def.title}${def.hint}`
}

/**
 * 主线 + 既有引导的组合。主线没做完时只报主线（一次只给一个答案）；
 * 全通后退回传入的旧引导，坏 fallback 一律退化成通用句子。
 */
export function storyHintWithFallback(
  claimed: readonly unknown[], input: StoryProgressInput | unknown, fallback: unknown,
): string {
  const story = storyHint(claimed, input)
  if (story) return story
  return typeof fallback === 'string' && fallback.length > 0
    ? fallback
    : '继续打怪攒战绩'
}

/** 某章的「当前一步」。该章已全完成 / 未知章节返回空串 */
export function storyChapterHint(
  chapter: unknown, claimed: readonly unknown[], input: StoryProgressInput | unknown,
): string {
  if (typeof chapter !== 'string') return ''
  const inChapter = STORY_QUESTS.filter((q) => q.chapter === chapter)
  if (inChapter.length === 0) return ''
  const rows = storyStatesFor(claimed, input)
  // 前置还没领奖的章节不算「当前该做」——那一步还锁着，不该把它报给玩家
  const next = inChapter.find((q) => rows.some(
    (r) => r.id === q.id && r.status !== 'done' && r.status !== 'locked',
  ))
  return next ? next.hint : ''
}
