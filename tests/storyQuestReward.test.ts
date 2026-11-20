import { describe, it, expect } from 'vitest'
import {
  storyRewardOf, storyRewardText, storyRewardTextOf,
  storyTotalRewards, storyChapterReward,
} from '../shared/storyQuestReward'

describe('storyQuestReward 奖励派生', () => {
  it('奖励表按 id 查得，未知/坏 id 返回 null', () => {
    expect(storyRewardOf('cun-kou-feng-sheng')).toEqual({ wuzhu: 20, exp: 30 })
    expect(storyRewardOf('can-bei-zhi-mi')).toEqual({ wuzhu: 400, exp: 360, item: 'huichengfu' })
    expect(storyRewardOf('nope')).toBeNull()
    expect(storyRewardOf(null as never)).toBeNull()
    expect(storyRewardOf('toString')).toBeNull()
  })

  it('奖励文案带道具名，未知任务与坏 def 返回空串', () => {
    expect(storyRewardText('cun-kou-feng-sheng')).toBe('20 五铢 · 30 经验')
    expect(storyRewardText('can-bei-zhi-mi')).toBe('400 五铢 · 360 经验 · 回城符')
    expect(storyRewardText('nope')).toBe('')
    expect(storyRewardTextOf({ wuzhu: NaN, exp: 10 } as never)).toBe('')
    expect(storyRewardTextOf({ wuzhu: 10, exp: -1 } as never)).toBe('')
    expect(storyRewardTextOf({ wuzhu: 10, exp: 20, item: 'nope' } as never))
      .toBe('10 五铢 · 20 经验')
  })

  it('累计奖励去重、忽略未知 id、坏输入归零', () => {
    expect(storyTotalRewards([])).toEqual({ wuzhu: 0, exp: 0, items: [] })
    expect(storyTotalRewards(['cun-kou-feng-sheng', 'zhu-lin-qing-she']))
      .toEqual({ wuzhu: 100, exp: 90, items: [] })
    expect(storyTotalRewards([
      'can-bei-zhi-mi', 'can-bei-zhi-mi', 'nope', 'toString',
    ])).toEqual({ wuzhu: 400, exp: 360, items: ['huichengfu'] })
    expect(storyTotalRewards(null as never)).toEqual({ wuzhu: 0, exp: 0, items: [] })
  })

  it('章节奖励小计只含本章任务', () => {
    expect(storyChapterReward('feng-sheng')).toEqual({ wuzhu: 200, exp: 170 })
    expect(storyChapterReward('xi-gu')).toEqual({ wuzhu: 490, exp: 400 })
    expect(storyChapterReward('nope')).toEqual({ wuzhu: 0, exp: 0 })
    expect(storyChapterReward(null as never)).toEqual({ wuzhu: 0, exp: 0 })
  })
})
