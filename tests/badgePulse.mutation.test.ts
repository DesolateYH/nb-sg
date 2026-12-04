import { describe, expect, it } from 'vitest'
import { badgePulse, pulsePeriodOf } from '../client/ui/badgePulse'

describe('badgePulse — 变异硬化（峰值时缩放最大）', () => {
  it('周期中点是峰值：缩放达到 1 + 0.14，且比谷底大', () => {
    const period = pulsePeriodOf('calm')
    const peak = badgePulse(period / 2, period)
    const trough = badgePulse(0, period)
    expect(peak.scale).toBeCloseTo(1.14, 10)
    expect(trough.scale).toBeCloseTo(1, 10)
  })
})
