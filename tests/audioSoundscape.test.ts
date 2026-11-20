import { describe, it, expect } from 'vitest'
import { soundscapeAt } from '../client/audio/soundscape'
import { ambientMix } from '../client/audio/ambient'

const SPELL = 20 * 150
const RAIN_TICK = SPELL + SPELL * 0.5

describe('soundscapeAt 综合视听同步读数', () => {
  it('无战斗时环境增益就是原混合，雨天有声部', () => {
    const s = soundscapeAt(RAIN_TICK, 0)
    expect(s.windGain).toBeCloseTo(ambientMix(RAIN_TICK).wind, 6)
    expect(s.rainGain).toBeCloseTo(1, 6)
    expect(s.voices).toHaveLength(2)
  })

  it('战斗拉满且地板为 0 时环境音全静，声部也不建', () => {
    const s = soundscapeAt(RAIN_TICK, 1, 0)
    expect(s.windGain).toBe(0)
    expect(s.rainGain).toBe(0)
    expect(s.voices).toEqual([])
  })

  it('默认地板让满战斗仍留一点环境底噪', () => {
    const s = soundscapeAt(RAIN_TICK, 1)
    expect(s.rainGain).toBeGreaterThan(0)
    expect(s.rainGain).toBeLessThan(1)
  })

  it('深夜比正午响，战斗越强压得越低', () => {
    const noon = soundscapeAt(0, 0)
    const night = soundscapeAt(Math.round(0.84 * 20 * 480), 0)
    expect(night.windGain).toBeGreaterThan(noon.windGain)

    let prev = Infinity
    for (let c = 0; c <= 1.0001; c += 0.05) {
      const v = soundscapeAt(RAIN_TICK, c).rainGain
      expect(v).toBeLessThanOrEqual(prev)
      prev = v
    }
  })

  it('坏输入安全退化：坏 tick 全静，坏战斗/地板不当成满战斗', () => {
    const bad = soundscapeAt(Number.NaN, 1)
    expect(bad.windGain).toBe(0)
    expect(bad.rainGain).toBe(0)
    expect(bad.voices).toEqual([])

    expect(soundscapeAt(RAIN_TICK, Number.NaN).rainGain).toBeCloseTo(1, 6)
    expect(soundscapeAt(RAIN_TICK, 0, Number.NaN).rainGain).toBeCloseTo(1, 6)
  })

  it('所有增益都有限且在 0..1', () => {
    for (const tick of [0, RAIN_TICK, 16500, -1, 1e9]) {
      for (const c of [-1, 0, 0.5, 1, 9]) {
        const s = soundscapeAt(tick, c)
        for (const v of [s.windGain, s.rainGain]) {
          expect(Number.isFinite(v)).toBe(true)
          expect(v).toBeGreaterThanOrEqual(0)
          expect(v).toBeLessThanOrEqual(1)
        }
      }
    }
  })
})
