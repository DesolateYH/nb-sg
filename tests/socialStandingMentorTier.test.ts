import { describe, it, expect } from 'vitest'
import * as ss from '../shared/socialStanding'

describe('socialStanding.mentorTier', () => {
  it('returns eligibility strings by level bracket (demo-created thresholds)', () => {
    // 门槛 demo 自创：10 级可拜师，20 级可收徒
    expect(ss.mentorTier(1)).toBe('尚不可拜师收徒')
    expect(ss.mentorTier(10)).toBe('可拜师')
    expect(ss.mentorTier(20)).toBe('可拜师收徒')
  })

  it('clamps bad levels to the lowest tier', () => {
    expect(ss.mentorTier(0)).toBe('尚不可拜师收徒')
    expect(ss.mentorTier(-3)).toBe('尚不可拜师收徒')
    expect(ss.mentorTier(NaN)).toBe('尚不可拜师收徒')
    expect(ss.mentorTier(Infinity)).toBe('可拜师收徒')
  })
})
