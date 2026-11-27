import { describe, it, expect } from 'vitest'
import { enhanceAdvice } from '../shared/companion/enhanceAdvice'
import { enhanceBonus, enhanceCost } from '../shared/equipEnhance'
import { ZERO_ATTRS } from '../shared/attrs'

describe('enhanceAdvice', () => {
  it('matches enhance derivation', () => {
    expect(enhanceAdvice(ZERO_ATTRS, 3).bonus).toEqual(enhanceBonus(ZERO_ATTRS, 3))
    expect(enhanceAdvice(ZERO_ATTRS, 3).cost).toBe(enhanceCost(3))
  })
  it('bad level clamps to zero', () => {
    expect(enhanceAdvice(ZERO_ATTRS, NaN).cost).toBe(enhanceCost(0))
  })
})
