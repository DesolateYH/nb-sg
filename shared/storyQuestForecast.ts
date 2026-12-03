/**
 * 主线章节的奖励预览：章内每一步的奖励，以及走到这一步时的累计数。纯函数；不进协议/存档。
 *
 * 调用方（计划）：任务栏的章节页，在章节标题下列「本章共 N 步，走完得 X 五铢」，
 * 每一行旁边显示走到这一步时的累计。数据全部从 storyQuest.ts 现算，不另存。
 * 奖励数值沿用 storyQuestReward 的 storyRewardOf，不在这里重写一份。
 */

import { storyChapterOf, storyQuestOf, type StoryQuestId } from './storyQuest'
import { storyChapterOrder } from './storyQuestGraph'
import { storyRewardOf } from './storyQuestReward'

export interface StoryForecastRow {
  id: StoryQuestId
  title: string
  wuzhu: number
  exp: number
  item?: string
  /** 完成到本步为止（含本步）的累计五铢 */
  cumWuzhu: number
  /** 完成到本步为止（含本步）的累计经验 */
  cumExp: number
}

/** 某章每一步的奖励与累计。未知章节返回空数组 */
export function storyChapterForecast(chapter: unknown): StoryForecastRow[] {
  if (!storyChapterOf(chapter)) return []
  const rows: StoryForecastRow[] = []
  let cumWuzhu = 0
  let cumExp = 0
  for (const id of storyChapterOrder(chapter)) {
    const def = storyQuestOf(id)
    const reward = storyRewardOf(id)
    if (!def || !reward) continue
    cumWuzhu += reward.wuzhu
    cumExp += reward.exp
    const row: StoryForecastRow = {
      id, title: def.title, wuzhu: reward.wuzhu, exp: reward.exp, cumWuzhu, cumExp,
    }
    if (reward.item !== undefined) row.item = reward.item
    rows.push(row)
  }
  return rows
}
