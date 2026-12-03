/**
 * 章节赠品一行：本章的阶段奖励里若带了道具，列出道具的显示名。纯函数；不进协议/存档。
 *
 * 调用方（计划）：章节页在奖励小计旁，让玩家提前知道这一章会送什么东西。
 * 道具 id 经 ITEMS 查名字，只认自有属性；查不到名字的赠品不列出，与 storyRewardText 同一口径。
 */

import { ITEMS } from './items'
import { storyChapterForecast } from './storyQuestForecast'

export function storyChapterGiftLine(chapter: unknown): string {
  const table = ITEMS as Record<string, { name?: string } | undefined>
  const names: string[] = []
  for (const row of storyChapterForecast(chapter)) {
    if (row.item === undefined) continue
    const name = Object.prototype.hasOwnProperty.call(table, row.item) ? (table[row.item]?.name ?? '') : ''
    if (name.length > 0 && !names.includes(name)) names.push(name)
  }
  return names.length === 0 ? '' : `本章赠品：${names.join('、')}`
}
