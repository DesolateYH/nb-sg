import { describe, it, expect } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import { RARE_ELITE_CYCLE_S } from '../shared/rareElite'
import { rareEliteCountdown } from '../shared/rareEliteCountdown'

const PERIOD = TICK_RATE * RARE_ELITE_CYCLE_S

describe('稀有精英轮换倒计时', () => {
  it('周期起点倒计时满，周期末趋近 0，换周期归满', () => {
    expect(rareEliteCountdown(0)).toBe(RARE_ELITE_CYCLE_S)
    expect(rareEliteCountdown(PERIOD - 1)).toBe(1)
    expect(rareEliteCountdown(PERIOD)).toBe(RARE_ELITE_CYCLE_S)
  })

  it('周期内单调递减', () => {
    let prev = Infinity
    for (let d = 0; d < PERIOD; d += 137) {
      const c = rareEliteCountdown(5 * PERIOD + d)
      expect(c).toBeLessThanOrEqual(prev)
      prev = c
    }
  })

  it('非有限/负 tick 也给出合法倒计时 [1, cycle]，不抛', () => {
    for (const bad of [NaN, Infinity, -Infinity, -1, -99999]) {
      const c = rareEliteCountdown(bad)
      expect(Number.isFinite(c)).toBe(true)
      expect(c).toBeGreaterThanOrEqual(1)
      expect(c).toBeLessThanOrEqual(RARE_ELITE_CYCLE_S)
    }
  })
})
