import { describe, it, expect } from 'vitest'
import { claimDonationRewards, pendingDonationRewards } from '../shared/guildDonationReward'

describe('帮会捐献第三档门槛 5000 的边界', () => {
  it('累计 4999 时还未达第三档，只有前两档待领', () => {
    expect(pendingDonationRewards(4999, []).map((t) => t.id)).toEqual(['d200', 'd1000'])
  })

  it('累计恰好 5000 时达到第三档，三档全部待领', () => {
    expect(pendingDonationRewards(5000, []).map((t) => t.id)).toEqual(['d200', 'd1000', 'd5000'])
  })

  it('累计 4999 领取时资金与贡献只算前两档', () => {
    const r = claimDonationRewards(4999, [])
    expect(r.ids).toEqual(['d200', 'd1000'])
    expect(r.funds).toBe(300 + 1000)
    expect(r.contribution).toBe(10 + 30)
  })

  it('累计 5000 领取时资金与贡献包含第三档', () => {
    const r = claimDonationRewards(5000, [])
    expect(r.ids).toEqual(['d200', 'd1000', 'd5000'])
    expect(r.funds).toBe(300 + 1000 + 4000)
    expect(r.contribution).toBe(10 + 30 + 100)
  })
})
