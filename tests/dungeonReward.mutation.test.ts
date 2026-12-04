import { describe, expect, it } from 'vitest'
import { computeDungeonReward, dungeonRewardText, type DungeonReward } from '../shared/dungeonReward'

describe('dungeonReward 变异硬化', () => {
  it('单人不加组队系数：竹林普通非首通 40 五铢 · 30 经验', () => {
    const rw = computeDungeonReward('zhulin_miyuan', 'normal', 1, false)
    expect(rw?.wuzhu).toBe(40)
    expect(rw?.exp).toBe(30)
  })

  it('三人组队按 1+(人数-1)×0.2 加成：竹林普通非首通 40 → 56', () => {
    expect(computeDungeonReward('zhulin_miyuan', 'normal', 3, false)?.wuzhu).toBe(56)
  })

  it('奖励文本里任一数值非有限就整体给空串，不写出 NaN', () => {
    expect(dungeonRewardText({ wuzhu: Number.NaN, exp: 30, items: [] } as DungeonReward)).toBe('')
    expect(dungeonRewardText({ wuzhu: 40, exp: Number.NaN, items: [] } as DungeonReward)).toBe('')
  })
})
