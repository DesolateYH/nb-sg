import { describe, it, expect } from 'vitest'
import {
  TRUST_DECAY, decayedTrust, trustLoss, isTrustBroken, decayLine,
} from '../shared/social/npcTrustDecay'

describe('信任衰减', () => {
  it('衰减参数为正整数', () => {
    expect(TRUST_DECAY.period).toBeGreaterThan(0)
    expect(TRUST_DECAY.amount).toBeGreaterThan(0)
  })

  it('decayedTrust 随时间下降且不低于 0', () => {
    expect(decayedTrust(100, 0)).toBe(100)
    expect(decayedTrust(100, TRUST_DECAY.period)).toBeLessThan(100)
    expect(decayedTrust(100, TRUST_DECAY.period * 1000)).toBe(0)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(decayedTrust(100, bad)).toBe(100)
      expect(decayedTrust(bad, 10)).toBe(0)
    }
  })

  it('trustLoss 是信任减少量，非负', () => {
    expect(trustLoss(100, 0)).toBe(0)
    expect(trustLoss(100, TRUST_DECAY.period)).toBe(TRUST_DECAY.amount)
    expect(trustLoss(NaN, 10)).toBe(0)
  })

  it('isTrustBroken 只认归零', () => {
    expect(isTrustBroken(decayedTrust(5, TRUST_DECAY.period * 100))).toBe(true)
    expect(isTrustBroken(100)).toBe(false)
    expect(isTrustBroken(NaN)).toBe(true)
  })

  it('decayLine 含剩余信任', () => {
    expect(decayLine(50, 0)).toContain('50')
    expect(decayLine(NaN, 0).length).toBeGreaterThan(0)
  })
})
