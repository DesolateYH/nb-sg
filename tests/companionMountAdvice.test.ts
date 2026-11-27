import { describe, it, expect } from 'vitest'
import { mountAdvice } from '../shared/companion/mountAdvice'
import { mountSpeedMul } from '../shared/travel'

describe('mountAdvice', () => {
  it('saves time proportional to distance', () => {
    const a = mountAdvice(1000, 220)
    expect(a.mul).toBe(mountSpeedMul())
    expect(mountAdvice(2000, 220).saveS).toBeCloseTo(a.saveS * 2, 6)
  })
  it('bad input gives zero', () => {
    expect(mountAdvice(NaN, 220).saveS).toBe(0)
    expect(mountAdvice(1000, 0).saveS).toBe(0)
  })
})
