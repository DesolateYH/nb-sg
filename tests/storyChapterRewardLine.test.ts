import { describe, it, expect } from 'vitest'
import { chapterRewardLine } from '../shared/storyChapterRewardLine'
import { storyChapterOf } from '../shared/storyQuest'
import { storyChapterOrder } from '../shared/storyQuestGraph'
import { storyRewardOf } from '../shared/storyQuestReward'

const CH = 'feng-sheng'

describe('storyChapterRewardLine.chapterRewardLine', () => {
  it('unknown or non-string chapter gives null', () => {
    expect(chapterRewardLine('no-such-chapter', [])).toBeNull()
    expect(chapterRewardLine(42, [])).toBeNull()
    expect(chapterRewardLine(undefined, [])).toBeNull()
  })

  it('with nothing claimed shows zero of the chapter total', () => {
    const total = storyChapterOrder(CH).length
    const r = chapterRewardLine(CH, [])!
    expect(r.claimed).toBe(0)
    expect(r.total).toBe(total)
    expect(r.wuzhu).toBe(0)
    expect(r.exp).toBe(0)
    expect(r.text).toBe(`${storyChapterOf(CH)!.name}：已领 0/${total} 份奖励，0 五铢 · 0 经验`)
  })

  it('a claimed quest in this chapter adds its reward to the line', () => {
    const first = storyChapterOrder(CH)[0]
    const rw = storyRewardOf(first)!
    const r = chapterRewardLine(CH, [first])!
    expect(r.claimed).toBe(1)
    expect(r.wuzhu).toBe(rw.wuzhu)
    expect(r.exp).toBe(rw.exp)
    expect(r.text).toContain(`已领 1/${r.total} 份奖励`)
  })

  it('quests from other chapters and duplicates do not count', () => {
    const first = storyChapterOrder(CH)[0]
    const other = storyChapterOrder('xi-gu')[0]
    const r = chapterRewardLine(CH, [first, first, other, 'bogus'])!
    expect(r.claimed).toBe(1)
  })

  it('bad claimed input degrades to zero without throwing', () => {
    for (const bad of [null, undefined, 'x', 7, {}]) {
      const r = chapterRewardLine(CH, bad as never)!
      expect(r.claimed).toBe(0)
      expect(r.text).not.toMatch(/NaN|undefined/)
    }
  })
})
