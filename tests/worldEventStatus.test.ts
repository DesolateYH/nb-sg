import { describe, it, expect } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import { worldEventAt, WORLD_EVENT_SPELL_S, worldEventName } from '../shared/worldEvent'
import { worldEventStatusText, worldEventRemainS } from '../shared/worldEventStatus'

describe('世界事件状态行', () => {
  it('状态行含事件名与剩余秒数', () => {
    const text = worldEventStatusText(0)
    expect(text).toContain(worldEventName(worldEventAt(0).id))
    expect(text).toContain('剩')
  })

  it('剩余秒数在一场之内单调递减，换场时回到满', () => {
    const period = TICK_RATE * WORLD_EVENT_SPELL_S
    expect(worldEventRemainS(0)).toBe(WORLD_EVENT_SPELL_S)
    expect(worldEventRemainS(period - 1)).toBeLessThan(worldEventRemainS(0))
    expect(worldEventRemainS(period)).toBe(WORLD_EVENT_SPELL_S)
  })

  it('非有限/负 tick 也给出完整状态行，不漏 NaN/undefined', () => {
    for (const bad of [NaN, Infinity, -Infinity, -1]) {
      const text = worldEventStatusText(bad)
      expect(text.length).toBeGreaterThan(0)
      expect(text).not.toMatch(/NaN|undefined/)
      expect(Number.isFinite(worldEventRemainS(bad))).toBe(true)
    }
  })
})
