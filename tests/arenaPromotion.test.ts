import { describe, expect, it } from 'vitest'
import { gapToNextTier, nextTierOf, promotionHint } from '../shared/arenaPromotion'

describe('arena promotion hints (demo-created thresholds)', () => {
  it('nextTierOf returns the tier above the current one', () => {
    expect(nextTierOf(0)?.id).toBe('silver')
    expect(nextTierOf(999)?.id).toBe('silver')
    expect(nextTierOf(1000)?.id).toBe('gold')
    expect(nextTierOf(1799)?.id).toBe('king')
  })

  it('the top tier has no next tier', () => {
    expect(nextTierOf(1800)).toBeNull()
    expect(nextTierOf(9999)).toBeNull()
  })

  it('nextTierOf returns null for non-finite ratings', () => {
    expect(nextTierOf(NaN)).toBeNull()
    expect(nextTierOf(Infinity)).toBeNull()
  })

  it('gapToNextTier counts whole points still missing', () => {
    expect(gapToNextTier(1150)).toBe(50)
    expect(gapToNextTier(1199.5)).toBe(1)
    expect(gapToNextTier(1200)).toBe(200)
  })

  it('gapToNextTier is null at the top or for non-finite ratings', () => {
    expect(gapToNextTier(1800)).toBeNull()
    expect(gapToNextTier(NaN)).toBeNull()
  })

  it('promotionHint names the next division and the points still needed', () => {
    expect(promotionHint(1150)).toBe('距黄金 I 还差 50 分')
    expect(promotionHint(0)).toBe('距白银 I 还差 1000 分')
  })

  it('promotionHint says so at the top and is empty for non-finite ratings', () => {
    expect(promotionHint(1800)).toBe('已是王者段位')
    expect(promotionHint(NaN)).toBe('')
  })
})
