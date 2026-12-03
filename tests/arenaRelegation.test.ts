import { describe, expect, it } from 'vitest'
import { DEMOTE_MARGIN, isNearDemotion, relegationHint } from '../shared/arenaRelegation'

describe('arena relegation hints (demo-created margin)', () => {
  it('the bottom tier can never demote', () => {
    expect(relegationHint(0)).toBe('青铜是最低段，不会掉段')
    expect(relegationHint(999)).toBe('青铜是最低段，不会掉段')
    expect(isNearDemotion(0)).toBe(false)
  })

  it('within the margin above a tier floor the hint warns how far to the drop', () => {
    expect(relegationHint(1000)).toBe('已贴近掉段线：再掉 1 分即跌回青铜')
    expect(relegationHint(1020)).toBe('已贴近掉段线：再掉 21 分即跌回青铜')
  })

  it('outside the margin the hint shows the safe buffer', () => {
    expect(relegationHint(1050)).toBe('暂不掉段：距白银下限 50 分')
    expect(relegationHint(1850)).toBe('暂不掉段：距王者下限 50 分')
  })

  it('isNearDemotion uses a strict margin boundary', () => {
    expect(DEMOTE_MARGIN).toBe(30)
    expect(isNearDemotion(1029)).toBe(true)
    expect(isNearDemotion(1030)).toBe(false)
  })

  it('non-finite ratings give no hint and are never near demotion', () => {
    expect(relegationHint(NaN)).toBe('')
    expect(relegationHint(Infinity)).toBe('')
    expect(isNearDemotion(NaN)).toBe(false)
  })
})
