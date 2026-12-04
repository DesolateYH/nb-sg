import { describe, expect, it } from 'vitest'
import { chapterRewardLine } from '../shared/storyChapterRewardLine'
import { storyChapterOrder } from '../shared/storyQuestGraph'
import { storyRewardOf } from '../shared/storyQuestReward'

const CH = 'feng-sheng'
const rewarded = storyChapterOrder(CH).filter((id) => storyRewardOf(id) !== null)

describe('storyChapterRewardLine 多份奖励累加', () => {
  it('本章至少有两份带奖励的任务，累加断言才有意义', () => {
    expect(rewarded.length).toBeGreaterThanOrEqual(2)
  })

  it('领两份奖励：已领数、五铢、经验都是两份之和，不是只取最后一份', () => {
    const [a, b] = rewarded
    const ra = storyRewardOf(a)!
    const rb = storyRewardOf(b)!
    const r = chapterRewardLine(CH, [a, b])!
    expect(r.claimed).toBe(2)
    expect(r.wuzhu).toBe(ra.wuzhu + rb.wuzhu)
    expect(r.exp).toBe(ra.exp + rb.exp)
    expect(r.text).toContain(
      `已领 2/${r.total} 份奖励，${ra.wuzhu + rb.wuzhu} 五铢 · ${ra.exp + rb.exp} 经验`,
    )
  })
})
