import { describe, it, expect } from 'vitest'
import {
  computeDungeonReward, dungeonRewardText, DUNGEON_LOOT,
} from '../shared/dungeonReward'
import { DIFFICULTIES } from '../shared/dungeonDifficulty'

describe('副本结算奖励', () => {
  it('坏 id / 难度给 null', () => {
    expect(computeDungeonReward('nope' as never, 'normal', 1, false)).toBeNull()
    expect(computeDungeonReward('zhulin_miyuan', 'nope' as never, 1, false)).toBeNull()
  })

  it('越难的副本奖励越高；首通比重复通关高', () => {
    const normal = computeDungeonReward('guji_youyuan', 'normal', 1, false)!
    const hard = computeDungeonReward('guji_youyuan', 'hard', 1, false)!
    const first = computeDungeonReward('guji_youyuan', 'normal', 1, true)!
    expect(hard.wuzhu).toBeGreaterThan(normal.wuzhu)
    expect(hard.exp).toBeGreaterThan(normal.exp)
    expect(first.wuzhu).toBeGreaterThan(normal.wuzhu)
    expect(first.exp).toBeGreaterThan(normal.exp)
  })

  it('外带副本比内带给得多', () => {
    const inner = computeDungeonReward('zhulin_miyuan', 'normal', 1, false)!
    const outer = computeDungeonReward('luanshi_shenyuan', 'normal', 1, false)!
    expect(outer.wuzhu).toBeGreaterThan(inner.wuzhu)
    expect(outer.exp).toBeGreaterThan(inner.exp)
  })

  it('组队人数被净化：0 / 负 / 小数 / NaN 都按 1 人算', () => {
    const base = computeDungeonReward('xigu_xianguan', 'normal', 1, false)!
    for (const n of [0, -3, 1.9, NaN, Infinity]) {
      const got = computeDungeonReward('xigu_xianguan', 'normal', n, false)!
      expect(got).toEqual(base)
    }
  })

  it('超大有限人数也不会溢出：夹到队伍上限，奖励始终有限', () => {
    const capped = computeDungeonReward('luanshi_shenyuan', 'nightmare', 1e308, true)!
    expect(Number.isFinite(capped.wuzhu)).toBe(true)
    expect(Number.isFinite(capped.exp)).toBe(true)
    expect(capped.wuzhu).toBeGreaterThan(0)
    expect(computeDungeonReward('zhulin_miyuan', 'normal', 99, false))
      .toEqual(computeDungeonReward('zhulin_miyuan', 'normal', 4, false))
  })

  it('奖励都是非负整数，物品来自该副本的掉落池', () => {
    for (const id of Object.keys(DUNGEON_LOOT) as (keyof typeof DUNGEON_LOOT)[]) {
      const rw = computeDungeonReward(id, 'normal', 2, false)!
      expect(Number.isInteger(rw.wuzhu) && rw.wuzhu >= 0).toBe(true)
      expect(Number.isInteger(rw.exp) && rw.exp >= 0).toBe(true)
      for (const item of rw.items) expect(DUNGEON_LOOT[id]).toContain(item)
    }
  })

  it('rewardText 显示五铢与经验；坏奖励给空串', () => {
    const rw = computeDungeonReward('zhulin_miyuan', 'normal', 1, false)!
    expect(dungeonRewardText(rw)).toMatch(/五铢/)
    expect(dungeonRewardText(rw)).toMatch(/经验/)
    expect(dungeonRewardText(null as never)).toBe('')
  })
})
