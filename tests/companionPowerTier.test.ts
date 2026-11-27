import { describe, it, expect } from 'vitest'
import { powerTier, powerCompare } from '../shared/companion/powerTier'

describe('powerTier', () => {
  it('monotonic tiers', () => {
    expect(powerTier(10)).toBe('初窥')
    expect(powerTier(100)).toBe('入门')
    expect(powerTier(500)).toBe('熟练')
    expect(powerTier(1000)).toBe('精进')
    expect(powerTier(5000)).toBe('登峰')
    expect(powerTier(NaN)).toBe('未知')
  })
  it('compare text', () => {
    expect(powerCompare(200, 100)).toContain('领先')
    expect(powerCompare(100, 200)).toContain('落后')
    expect(powerCompare(100, 100)).toContain('相当')
    expect(powerCompare(NaN, 100)).toBe('')
  })
  it('finite operands whose difference overflows return empty text', () => {
    expect(powerCompare(1e308, -1e308)).toBe('')
    expect(powerCompare(-1e308, 1e308)).toBe('')
  })
})
