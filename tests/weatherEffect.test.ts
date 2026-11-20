import { describe, it, expect } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import { WEATHER_SPELL_S } from '../shared/weather'
import { weatherEffectAt, WEATHER_EFFECT } from '../shared/weatherEffect'

const PERIOD = TICK_RATE * WEATHER_SPELL_S

describe('天气影响玩法（纯派生）', () => {
  it('晴天移动与受伤都不变', () => {
    // CYCLE[0] 是晴，强度恒 0
    const e = weatherEffectAt(0)
    expect(e.moveMul).toBe(1)
    expect(e.dmgTakenMul).toBe(1)
  })

  it('雨天满强度时移速降到表里的值、受伤升到表里的值', () => {
    // CYCLE[1] 是雨，一场中段 k=0.5 强度为 1
    const e = weatherEffectAt(PERIOD + Math.floor(PERIOD * 0.5))
    expect(e.moveMul).toBeCloseTo(WEATHER_EFFECT.rain.moveMul, 6)
    expect(e.dmgTakenMul).toBeCloseTo(WEATHER_EFFECT.rain.dmgTakenMul, 6)
  })

  it('雨势渐入时影响介于中性与满强度之间，不是硬切', () => {
    const e = weatherEffectAt(PERIOD + Math.floor(PERIOD * 0.11))
    expect(e.moveMul).toBeLessThan(1)
    expect(e.moveMul).toBeGreaterThan(WEATHER_EFFECT.rain.moveMul)
  })

  it('任何 tick（含坏值）都给出有限、有界的倍率', () => {
    for (const tick of [NaN, Infinity, -Infinity, -1, 0, 1, PERIOD * 100]) {
      const e = weatherEffectAt(tick)
      expect(Number.isFinite(e.moveMul)).toBe(true)
      expect(Number.isFinite(e.dmgTakenMul)).toBe(true)
      expect(e.moveMul).toBeGreaterThanOrEqual(WEATHER_EFFECT.rain.moveMul)
      expect(e.moveMul).toBeLessThanOrEqual(1)
      expect(e.dmgTakenMul).toBeGreaterThanOrEqual(1)
    }
  })
})
