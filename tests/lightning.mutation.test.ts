import { describe, it, expect } from 'vitest'
import { MAP_H, MAP_W, TICK_RATE } from '../shared/constants'
import { weatherAt } from '../shared/weather'
import { lightningAt, LIGHTNING } from '../shared/lightning'

// 变异硬化：钉住雷的确定性（第 3360 tick 固定是 bolt-28 与落点）、
// 同一道雷 5 tick 的窗口（into 0..4 有雷、into=5 无雷）、落点始终在离图边 margin 之内，
// 以及半径/伤害的设计值。雨势从 0 爬升，第一道够强的雷出现在 3360。
const RAIN_START = TICK_RATE * 150
const FIRST_STRONG_BOLT = RAIN_START + 360
const strong = (t: number): boolean => {
  const w = weatherAt(t)
  return w.id === 'rain' && w.strength >= LIGHTNING.minStrength
}

describe('lightning 变异硬化', () => {
  it('雨中第一道够强的雷是 bolt-28，落点 (7775, 7681)，半径 130、伤害 24', () => {
    expect(lightningAt(FIRST_STRONG_BOLT)).toEqual({
      id: 'bolt-28', x: 7775, y: 7681, radius: 130, damage: 24,
    })
  })

  it('同一道雷的窗口内各 tick 共用同一个 id（第 3361 tick 仍是 bolt-28）', () => {
    expect(strong(FIRST_STRONG_BOLT + 1)).toBe(true)
    expect(lightningAt(FIRST_STRONG_BOLT + 1)?.id).toBe('bolt-28')
  })

  it('窗口恰好 5 tick：第 6 个 tick（into=5）不再落雷', () => {
    expect(strong(FIRST_STRONG_BOLT + 4)).toBe(true)
    expect(strong(FIRST_STRONG_BOLT + 5)).toBe(true)
    expect(lightningAt(FIRST_STRONG_BOLT + 4)).not.toBeNull()
    expect(lightningAt(FIRST_STRONG_BOLT + 5)).toBeNull()
  })

  it('落点永远落在离图边 margin 之内的矩形里（多个雨季周期采样）', () => {
    const m = LIGHTNING.margin
    let n = 0
    for (let t = 0; t < 60000; t++) {
      const b = lightningAt(t)
      if (!b) continue
      n++
      expect(b.x).toBeGreaterThanOrEqual(m)
      expect(b.x).toBeLessThanOrEqual(MAP_W - m)
      expect(b.y).toBeGreaterThanOrEqual(m)
      expect(b.y).toBeLessThanOrEqual(MAP_H - m)
    }
    expect(n).toBeGreaterThan(50)
  })
})
