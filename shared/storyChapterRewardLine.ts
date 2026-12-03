/**
 * 章节奖励行：某一章「已领几份任务奖励、领到多少」写成一行。纯派生，不进协议/存档。
 *
 * 「领没领」由调用方传入的 claimed 任务 id 列表表达（与 storyTotalRewards 同一口径），
 * 章内任务与奖励分别来自 storyChapterOrder / storyRewardOf，不另记状态。
 *
 * ⚠ 文案措辞是 demo 自创。
 */
import { storyChapterOf } from './storyQuest'
import { storyChapterOrder } from './storyQuestGraph'
import { storyRewardOf } from './storyQuestReward'

export interface ChapterRewardLine {
  chapterId: string
  name: string
  /** 本章已领奖的任务数 */
  claimed: number
  /** 本章任务总数 */
  total: number
  /** 本章已领的五铢合计 */
  wuzhu: number
  /** 本章已领的经验合计 */
  exp: number
  /** 「村口风声：已领 1/3 份奖励，100 五铢 · 80 经验」 */
  text: string
}

/** 章节不存在返回 null；claimed 非数组或含坏值时当作没领过，不抛 */
export function chapterRewardLine(chapter: unknown, claimed: unknown): ChapterRewardLine | null {
  const def = storyChapterOf(chapter)
  if (!def) return null
  const order = storyChapterOrder(def.id)
  const got = new Set(
    Array.isArray(claimed) ? claimed.filter((v): v is string => typeof v === 'string') : [],
  )
  let wuzhu = 0
  let exp = 0
  let n = 0
  for (const id of order) {
    if (!got.has(id)) continue
    const r = storyRewardOf(id)
    if (!r) continue
    n += 1
    wuzhu += r.wuzhu
    exp += r.exp
  }
  return {
    chapterId: def.id,
    name: def.name,
    claimed: n,
    total: order.length,
    wuzhu,
    exp,
    text: `${def.name}：已领 ${n}/${order.length} 份奖励，${wuzhu} 五铢 · ${exp} 经验`,
  }
}
