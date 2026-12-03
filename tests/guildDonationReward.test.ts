import { describe, it, expect } from 'vitest'
import {
  DONATION_TIERS, pendingDonationRewards, claimDonationRewards,
} from '../shared/guildDonationReward'

describe('帮会捐献里程碑奖励（guildDonationReward）', () => {
  it('三档门槛、资金、贡献奖励都随档位递增，全部是 demo 自创正数', () => {
    expect(DONATION_TIERS.length).toBe(3)
    for (let i = 0; i < DONATION_TIERS.length; i++) {
      const t = DONATION_TIERS[i]
      expect(t.need).toBeGreaterThan(0)
      expect(t.funds).toBeGreaterThan(0)
      expect(t.contribution).toBeGreaterThan(0)
      if (i > 0) {
        expect(t.need).toBeGreaterThan(DONATION_TIERS[i - 1].need)
        expect(t.funds).toBeGreaterThan(DONATION_TIERS[i - 1].funds)
        expect(t.contribution).toBeGreaterThan(DONATION_TIERS[i - 1].contribution)
      }
    }
  })

  it('累计捐献未达门槛时没有待领奖励，达到门槛才算待领', () => {
    expect(pendingDonationRewards(0, [])).toEqual([])
    expect(pendingDonationRewards(199, [])).toEqual([])
    expect(pendingDonationRewards(200, []).map((t) => t.id)).toEqual(['d200'])
  })

  it('已领取的档位不再出现在待领列表里', () => {
    expect(pendingDonationRewards(1000, []).map((t) => t.id)).toEqual(['d200', 'd1000'])
    expect(pendingDonationRewards(1000, ['d200']).map((t) => t.id)).toEqual(['d1000'])
  })

  it('一次领取给出新领到的档位、资金与贡献合计，并返回领取后的完整列表', () => {
    const r = claimDonationRewards(1000, [])
    expect(r.ids).toEqual(['d200', 'd1000'])
    expect(r.funds).toBe(300 + 1000)
    expect(r.contribution).toBe(10 + 30)
    expect(r.claimed).toEqual(['d200', 'd1000'])
  })

  it('重复领取是幂等的：已领过的档位不会再发第二次', () => {
    const first = claimDonationRewards(1000, [])
    const second = claimDonationRewards(1000, first.claimed)
    expect(second.ids).toEqual([])
    expect(second.funds).toBe(0)
    expect(second.contribution).toBe(0)
    expect(second.claimed).toEqual(['d200', 'd1000'])
  })

  it('已领列表里的未知 id 与原型链键被丢弃，不影响判定', () => {
    const r = claimDonationRewards(200, ['toString', 'zzz', 'd200'] as string[])
    expect(r.ids).toEqual([])
    expect(r.claimed).toEqual(['d200'])
    const fresh = claimDonationRewards(200, ['toString', 'zzz'])
    expect(fresh.ids).toEqual(['d200'])
    expect(fresh.claimed).toEqual(['d200'])
  })

  it('坏累计值（负数、小数、NaN、无穷）一律当 0，不发奖也不抛错', () => {
    for (const v of [-5, 1.5, NaN, Infinity, -Infinity]) {
      expect(() => claimDonationRewards(v, [])).not.toThrow()
      expect(claimDonationRewards(v, []).ids).toEqual([])
      expect(pendingDonationRewards(v, [])).toEqual([])
    }
  })

  it('已领列表为 null 或非数组时按空列表处理', () => {
    expect(claimDonationRewards(200, null as unknown as string[]).ids).toEqual(['d200'])
    expect(claimDonationRewards(200, 'd200' as unknown as string[]).ids).toEqual(['d200'])
  })

  it('不修改调用方传入的已领列表', () => {
    const claimed = ['d200']
    claimDonationRewards(1000, claimed)
    expect(claimed).toEqual(['d200'])
  })
})
