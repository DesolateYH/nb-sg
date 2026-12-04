import { describe, expect, it } from 'vitest'
import { storyChapterRewardLines } from '../client/ui/storyChapterInfo'
import { STORY_CHAPTERS } from '../shared/storyQuest'
import { storyChainOrder } from '../shared/storyQuestGraph'
import { chapterRewardLine } from '../shared/storyChapterRewardLine'

describe('storyChapterRewardLines：悬赏页主线章节奖励的逐章一行', () => {
  it('每章一行，顺序与 STORY_CHAPTERS 一致，文案与 chapterRewardLine 逐字相同', () => {
    const claimed = storyChainOrder().slice(0, 2)
    const lines = storyChapterRewardLines(claimed)
    expect(lines).toHaveLength(STORY_CHAPTERS.length)
    expect(lines).toEqual(
      STORY_CHAPTERS.map((c) => chapterRewardLine(c.id, claimed)!.text),
    )
  })

  it('没有领过任何奖励时每章都写「已领 0/…」', () => {
    const lines = storyChapterRewardLines([])
    expect(lines.every((l) => l.includes('已领 0/'))).toBe(true)
  })

  it('claimed 不是数组时当作没领过，不抛错', () => {
    expect(storyChapterRewardLines(undefined)).toEqual(storyChapterRewardLines([]))
    expect(storyChapterRewardLines('oops')).toEqual(storyChapterRewardLines([]))
  })
})
