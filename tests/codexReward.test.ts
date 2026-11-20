import { describe, it, expect } from 'vitest'
import { CODEX_TOTAL } from '../shared/codexIndex'
import { ITEMS } from '../shared/items'
import { codexProgress } from '../shared/codexProgress'
import {
  CODEX_REWARDS, rewardsAtCount, nextReward, claimableRewards, rewardSummary,
} from '../shared/codexReward'

describe('收集里程碑奖励', () => {
  it('五档升序，最后一档正好是图鉴全条数，奖励物品都真实存在', () => {
    expect(CODEX_REWARDS.length).toBe(5)
    const needs = CODEX_REWARDS.map((r) => r.need)
    expect([...needs].sort((a, b) => a - b)).toEqual(needs)
    expect(needs[needs.length - 1]).toBe(CODEX_TOTAL)
    for (const r of CODEX_REWARDS) {
      expect(ITEMS[r.reward.itemId]).toBeDefined()
      expect(Number.isSafeInteger(r.reward.count) && r.reward.count > 0).toBe(true)
    }
  })

  it('按点亮数取已达档：边界恰好算达到', () => {
    expect(rewardsAtCount(0)).toEqual([])
    expect(rewardsAtCount(4)).toEqual([])
    expect(rewardsAtCount(5).map((r) => r.id)).toEqual(['r5'])
    expect(rewardsAtCount(10).map((r) => r.id)).toEqual(['r5', 'r10'])
    expect(rewardsAtCount(CODEX_TOTAL).map((r) => r.id)).toEqual(CODEX_REWARDS.map((r) => r.id))
  })

  it('下一档：刚拿过这一档就指向再下一档，全达成返回 null', () => {
    expect(nextReward(0)?.id).toBe('r5')
    expect(nextReward(5)?.id).toBe('r10')
    expect(nextReward(CODEX_TOTAL - 1)?.id).toBe(CODEX_REWARDS[CODEX_REWARDS.length - 1]?.id)
    expect(nextReward(CODEX_TOTAL)).toBeNull()
  })

  it('坏输入全灭不抛：NaN / 负数 / null / 字符串 / 超大数', () => {
    expect(rewardsAtCount(NaN)).toEqual([])
    expect(rewardsAtCount(-1)).toEqual([])
    expect(rewardsAtCount(null as never)).toEqual([])
    expect(rewardsAtCount('5' as never)).toEqual([])
    expect(nextReward(Infinity)).toBeNull()
    expect(nextReward(-1)?.id).toBe('r5')
  })

  it('从进度对象直接取已达档，坏进度给空', () => {
    const p = codexProgress(null)
    expect(claimableRewards(p)).toEqual([])
    expect(claimableRewards(null)).toEqual([])
    const fake = { lit: 10 } as ReturnType<typeof codexProgress>
    expect(claimableRewards(fake).map((r) => r.id)).toEqual(['r5', 'r10'])
  })

  it('小数点亮数在已达档与摘要之间口径一致：9.5 已过 5 档、下一档还差 1', () => {
    const p = { lit: 9.5 } as ReturnType<typeof codexProgress>
    expect(claimableRewards(p).map((r) => r.id)).toEqual(['r5'])
    const s = rewardSummary(p)
    expect(s.reached).toBe(1)
    expect(s.nextNeed).toBe(10)
    expect(s.remaining).toBe(1)
  })

  it('非有限点亮数在所有函数里口径一致：没有下一档', () => {
    const p = { lit: NaN } as ReturnType<typeof codexProgress>
    expect(nextReward(p.lit)).toBeNull()
    expect(claimableRewards(p)).toEqual([])
    const s = rewardSummary(p)
    expect(s.reached).toBe(0)
    expect(s.nextNeed).toBeNull()
    expect(s.remaining).toBe(0)
    expect(rewardSummary({ lit: Infinity } as ReturnType<typeof codexProgress>).nextNeed).toBeNull()
  })

  it('奖励摘要给出已达标数/总数与下一档还差几条', () => {
    const s = rewardSummary({ lit: 7 } as ReturnType<typeof codexProgress>)
    expect(s.reached).toBe(1)
    expect(s.total).toBe(CODEX_REWARDS.length)
    expect(s.nextNeed).toBe(10)
    expect(s.remaining).toBe(3)
    expect(rewardSummary(null).reached).toBe(0)
    expect(rewardSummary({ lit: CODEX_TOTAL } as ReturnType<typeof codexProgress>).nextNeed).toBeNull()
  })
})
