import { describe, expect, it } from 'vitest'
import {
  ARENA_REWARDS,
  rankRewardCoins,
  rewardForRating,
  rewardForTier,
  seasonGrant,
  type ArenaReward,
} from '../shared/arenaReward'

const reward = (id: string): ArenaReward | null => rewardForTier(id)

describe('arena rewards (demo-created tables)', () => {
  it('every tier has a reward, ascending coins with tier', () => {
    const ids = ['bronze', 'silver', 'gold', 'platinum', 'diamond', 'king']
    const coins = ids.map((id) => reward(id)?.coins ?? -1)
    expect(coins).toEqual([50, 100, 200, 350, 600, 1000])
    for (let i = 1; i < coins.length; i++) expect(coins[i]).toBeGreaterThan(coins[i - 1])
  })

  it('rewardForTier rejects unknown / non-string ids', () => {
    expect(reward('nope')).toBeNull()
    expect(reward('')).toBeNull()
    expect(rewardForTier(123 as unknown as string)).toBeNull()
    expect(rewardForTier(null as unknown as string)).toBeNull()
    // 原型链键不是合法段位，不能被当成一条奖励
    expect(reward('constructor')).toBeNull()
    expect(reward('toString')).toBeNull()
    expect(reward('__proto__')).toBeNull()
  })

  it('rewardForRating uses the tier mapping and guards bad ratings', () => {
    expect(rewardForRating(1000)?.tierId).toBe('silver')
    expect(rewardForRating(1800)?.tierId).toBe('king')
    expect(rewardForRating(NaN)).toBeNull()
    expect(rewardForRating(Infinity)).toBeNull()
  })

  it('reward table entries are internally consistent', () => {
    for (const [id, r] of Object.entries(ARENA_REWARDS)) {
      expect(r.tierId).toBe(id)
      expect(r.title.length).toBeGreaterThan(0)
      expect(r.coins).toBeGreaterThan(0)
      expect(r.badge.length).toBeGreaterThan(0)
    }
  })

  it('rankRewardCoins follows demo thresholds', () => {
    expect(rankRewardCoins(1)).toBe(1000)
    expect(rankRewardCoins(2)).toBe(500)
    expect(rankRewardCoins(3)).toBe(500)
    expect(rankRewardCoins(4)).toBe(200)
    expect(rankRewardCoins(10)).toBe(200)
    expect(rankRewardCoins(11)).toBe(0)
    expect(rankRewardCoins(0)).toBe(0)
    expect(rankRewardCoins(-1)).toBe(0)
    expect(rankRewardCoins(1.5)).toBe(0)
    expect(rankRewardCoins(NaN)).toBe(0)
  })

  it('seasonGrant combines tier coins with the rank bonus', () => {
    const g = seasonGrant(1, 1200) // gold tier (200) + rank1 (1000)
    expect(g.coins).toBe(1200)
    expect(g.title).toBe(reward('gold')?.title)
  })

  it('seasonGrant stays finite and empty-titled for bad inputs', () => {
    const g = seasonGrant(NaN, NaN)
    expect(g.coins).toBe(0)
    expect(g.title).toBe('')
  })
})
