import { describe, it, expect } from 'vitest'
import { durabilityAdvice } from '../shared/companion/durabilityAdvice'

describe('durabilityAdvice', () => {
  it('broken at zero and full mul', () => {
    expect(durabilityAdvice(0).broken).toBe(true)
    expect(durabilityAdvice(100).mul).toBe(1)
  })
  it('bad value clamps to zero', () => {
    expect(durabilityAdvice(NaN).current).toBe(0)
    expect(durabilityAdvice(Infinity).current).toBe(0)
  })
})
