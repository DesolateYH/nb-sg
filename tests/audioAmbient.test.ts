import { describe, it, expect } from 'vitest'
import { ambientMix } from '../client/audio/ambient'

const DAY = 20 * 480   // TICK_RATE × DAY_LENGTH_S
const SPELL = 20 * 150 // TICK_RATE × WEATHER_SPELL_S

describe('ambientMix 环境音跟随昼夜与天气', () => {
  it('非有限 tick 退化为全静音，不把 NaN 漏进音频层', () => {
    for (const t of [Number.NaN, Infinity, -Infinity]) {
      expect(ambientMix(t)).toEqual({ wind: 0, rain: 0 })
    }
  })

  it('正午晴天几乎无风无雨 —— 画面是静的，声音也该是', () => {
    const m = ambientMix(0)
    expect(m.rain).toBe(0)
    expect(m.wind).toBeGreaterThan(0)
    expect(m.wind).toBeLessThan(0.15)
  })

  it('深夜风声明显大于正午 —— 同一张图天黑了听着也该不同', () => {
    const noon = ambientMix(0)
    const night = ambientMix(Math.round(0.84 * DAY)) // t=0.84 深夜，天气轮到第 3 格（晴）
    expect(night.wind).toBeGreaterThan(noon.wind + 0.3)
    expect(night.rain).toBe(0)
  })

  it('雨天雨声随雨势起来，晴天雨声为零', () => {
    const rain = ambientMix(SPELL + SPELL * 0.5) // 天气第 2 格=雨，正中间强度 1
    expect(rain.rain).toBeCloseTo(1, 5)
    expect(ambientMix(0).rain).toBe(0)
  })

  it('扬尘天风声被抬高但不出雨声', () => {
    const dust = ambientMix(SPELL * 5 + SPELL * 0.5)    // 第 6 格=扬尘
    const clear = ambientMix(SPELL * 4 + SPELL * 0.5)   // 第 5 格=晴
    expect(dust.rain).toBe(0)
    expect(dust.wind).toBeGreaterThan(clear.wind + 0.15)
  })

  it('风与雨都夹在 0..1，负数与超大 tick 也不破界', () => {
    for (const t of [0, 8064, 4500, 16500, -1, 1e9]) {
      const m = ambientMix(t)
      expect(m.wind).toBeGreaterThanOrEqual(0)
      expect(m.wind).toBeLessThanOrEqual(1)
      expect(m.rain).toBeGreaterThanOrEqual(0)
      expect(m.rain).toBeLessThanOrEqual(1)
    }
  })
})
