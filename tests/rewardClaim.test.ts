import { describe, it, expect } from 'vitest'
import { COMMISSIONS } from '../shared/jianghu/bountyCommission'
import {
  CLAIMS, claimOf, canClaim, claimReward, claimLine, claimTargets,
} from '../shared/jianghu/rewardClaim'

describe('领赏凭证', () => {
  it('凭证由委托现算，数量一致', () => {
    expect(CLAIMS.length).toBe(COMMISSIONS.length)
    for (const c of CLAIMS) {
      expect(c.id.length).toBeGreaterThan(0)
      expect(c.need).toBeGreaterThan(0)
    }
  })

  it('claimOf 按 id 取副本，未知给 null', () => {
    const c = CLAIMS[0]
    const got = claimOf(c.id)!
    expect(got).toEqual(c)
    got.need = -1
    expect(claimOf(c.id)!.need).not.toBe(-1)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(claimOf(bad)).toBeNull()
      expect(canClaim(bad, 100)).toBe(false)
      expect(claimReward(bad, 100)).toBe(0)
      expect(claimLine(bad)).toBe('')
    }
  })

  it('canClaim 需进度达标', () => {
    const c = CLAIMS[0]
    expect(canClaim(c.id, c.need)).toBe(true)
    expect(canClaim(c.id, c.need - 1)).toBe(false)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(canClaim(c.id, bad)).toBe(false)
    }
  })

  it('claimReward 达标才给赏钱，否则 0', () => {
    const c = CLAIMS[0]
    const commission = COMMISSIONS.find((x) => x.id === c.id)!
    expect(claimReward(c.id, c.need)).toBe(commission.wuzhu)
    expect(claimReward(c.id, 0)).toBe(0)
  })

  it('claimTargets 列全部凭证 id，claimLine 含需求', () => {
    expect(claimTargets()).toContain(CLAIMS[0].id)
    expect(claimTargets().length).toBe(CLAIMS.length)
    expect(claimLine(CLAIMS[0].id)).toContain(String(CLAIMS[0].need))
  })
})
