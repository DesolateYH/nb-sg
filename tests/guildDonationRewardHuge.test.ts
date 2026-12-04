import { describe, it, expect } from 'vitest'
import { claimDonationRewards, pendingDonationRewards } from '../shared/guildDonationReward'

describe('guildDonationReward 超大有限累计捐献应领全部档位', () => {
  it('累计 1e16（超过安全整数）领全部三档，而不是当 0', () => {
    const r = claimDonationRewards(1e16, [])
    expect(r.ids).toEqual(['d200', 'd1000', 'd5000'])
    expect(r.funds).toBe(300 + 1000 + 4000)
    expect(r.contribution).toBe(10 + 30 + 100)
    expect(r.claimed).toEqual(['d200', 'd1000', 'd5000'])
  })

  it('待领列表同样给出全部三档', () => {
    expect(pendingDonationRewards(1e16, []).map((t) => t.id)).toEqual(['d200', 'd1000', 'd5000'])
  })

  it('MAX_SAFE_INTEGER 本身也领全部三档', () => {
    expect(claimDonationRewards(Number.MAX_SAFE_INTEGER, []).ids).toEqual(['d200', 'd1000', 'd5000'])
  })

  it('非有限（Infinity）仍当 0，不发奖励', () => {
    expect(claimDonationRewards(Number.POSITIVE_INFINITY, []).ids).toEqual([])
  })
})
