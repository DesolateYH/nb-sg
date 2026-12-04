import { describe, expect, it } from 'vitest'
import { dungeonRewardPreview } from '../shared/dungeonGuide'
import { computeDungeonReward, dungeonRewardText } from '../shared/dungeonReward'

describe('dungeonGuide 变异硬化', () => {
  it('奖励预览按非首通计算，与非首通的结算文本逐字一致', () => {
    const rw = computeDungeonReward('zhulin_miyuan', 'normal', 1, false)
    expect(dungeonRewardPreview('zhulin_miyuan', 'normal')).toBe(`预计 ${dungeonRewardText(rw)}`)
  })
})
