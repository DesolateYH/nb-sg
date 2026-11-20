import { describe, it, expect } from 'vitest'
import { WEATHER_SPELL_S, rampEase, weatherAt } from '../shared/weather'
import { TICK_RATE } from '../shared/constants'

const tickOf = (sec: number) => Math.round(sec * TICK_RATE)

describe('rampEase — 天气渐入渐出的平滑曲线（demo 自创，无官方数值）', () => {
  it('端点与中点不动 —— 起止浓度与最浓时刻都不变', () => {
    expect(rampEase(0)).toBe(0)
    expect(rampEase(1)).toBe(1)
    expect(rampEase(0.5)).toBeCloseTo(0.5, 9)
  })

  it('两端导数为 0 —— 线性包络在起止两帧有折角，雨像被开关', () => {
    expect(rampEase(0.02)).toBeLessThan(0.001)
    expect(1 - rampEase(0.98)).toBeLessThan(0.001)
  })

  it('单调且夹在 0..1', () => {
    let prev = -1
    for (let k = -0.3; k <= 1.3; k += 0.01) {
      const v = rampEase(k)
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
      expect(v).toBeGreaterThanOrEqual(prev)
      prev = v
    }
  })

  it('非有限输入退化成端点，不把雨量变成 NaN', () => {
    expect(rampEase(NaN)).toBe(0)
    expect(rampEase(Infinity)).toBe(1)
    expect(rampEase(-Infinity)).toBe(0)
  })
})

describe('weatherAt 的包络平滑', () => {
  it('雨势起止不是线性爬升 —— 四分位处远低于线性值，三四分位处远高于线性值', () => {
    const start = tickOf(WEATHER_SPELL_S) // 第一场雨
    expect(weatherAt(start).id).toBe('rain')
    const ramp = 0.22 * WEATHER_SPELL_S * TICK_RATE // 与 shared/weather RAMP 同源
    expect(weatherAt(start + Math.round(ramp * 0.25)).strength).toBeLessThan(0.18)
    expect(weatherAt(start + Math.round(ramp * 0.75)).strength).toBeGreaterThan(0.82)
  })

  it('包络改了之后相邻 tick 仍然不跳变', () => {
    let prev = weatherAt(0)
    for (let tick = 1; tick < tickOf(WEATHER_SPELL_S * 6); tick++) {
      const cur = weatherAt(tick)
      expect(Math.abs(cur.strength - prev.strength), `tick ${tick}`).toBeLessThan(0.05)
      if (cur.id !== prev.id) {
        expect(prev.strength).toBeLessThan(0.02)
        expect(cur.strength).toBeLessThan(0.02)
      }
      prev = cur
    }
  })
})
