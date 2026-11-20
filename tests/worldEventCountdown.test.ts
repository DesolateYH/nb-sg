import { describe, it, expect } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import { WORLD_EVENT_SPELL_S } from '../shared/worldEvent'
import { worldEventCountdown } from '../shared/worldEventCountdown'

const PERIOD = TICK_RATE * WORLD_EVENT_SPELL_S

describe('世界事件倒计时', () => {
  it('周期起点满，末趋 1，换周期归满', () => {
    expect(worldEventCountdown(0)).toBe(WORLD_EVENT_SPELL_S)
    expect(worldEventCountdown(PERIOD - 1)).toBe(1)
    expect(worldEventCountdown(PERIOD)).toBe(WORLD_EVENT_SPELL_S)
  })

  it('周期内单调递减', () => {
    let prev = Infinity
    for (let d = 0; d < PERIOD; d += 211) {
      const c = worldEventCountdown(3 * PERIOD + d)
      expect(c).toBeLessThanOrEqual(prev)
      prev = c
    }
  })

  it('非有限/负 tick 给出合法 [1,spell] 值，不抛', () => {
    for (const bad of [NaN, Infinity, -Infinity, -1, -12345]) {
      const c = worldEventCountdown(bad)
      expect(Number.isFinite(c)).toBe(true)
      expect(c).toBeGreaterThanOrEqual(1)
      expect(c).toBeLessThanOrEqual(WORLD_EVENT_SPELL_S)
    }
  })
})
