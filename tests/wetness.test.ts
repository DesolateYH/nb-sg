import { describe, it, expect } from 'vitest'
import { wetVeil, wetnessOf, weatherVeil } from '../client/render/weather'
import type { Weather } from '../shared/weather'

const w = (id: Weather['id'], strength = 1): Weather => ({ id, strength })

describe('wetnessOf — 地面被淋湿的程度（demo 自创）', () => {
  it('雨最湿，扬尘略脏，雾和晴不湿', () => {
    expect(wetnessOf(w('rain'))).toBeGreaterThan(0.7)
    expect(wetnessOf(w('dust'))).toBeGreaterThan(0)
    expect(wetnessOf(w('dust'))).toBeLessThan(wetnessOf(w('rain')))
    expect(wetnessOf(w('fog'))).toBe(0)
    expect(wetnessOf(w('clear'))).toBe(0)
  })

  it('随强度线性，且永远落在 0..1', () => {
    expect(wetnessOf(w('rain', 0.5))).toBeCloseTo(wetnessOf(w('rain', 1)) / 2, 9)
    for (const strength of [-1, 0, 0.5, 1, 2]) {
      expect(wetnessOf(w('rain', strength))).toBeGreaterThanOrEqual(0)
      expect(wetnessOf(w('rain', strength))).toBeLessThanOrEqual(1)
    }
  })

  it('未知 id 与非有限强度退化成不湿，不抛错不产出 NaN', () => {
    expect(wetnessOf(w('storm' as never))).toBe(0)
    expect(wetnessOf(w('toString' as never))).toBe(0)
    expect(wetnessOf(w('rain', NaN))).toBe(0)
    expect(wetnessOf(w('rain', Infinity))).toBe(0)
  })
})

describe('wetVeil / weatherVeil — 湿地面色罩', () => {
  it('晴天地罩完全透明，雨天多一层压暗的冷色', () => {
    const clear = wetVeil(w('clear'))
    const rain = wetVeil(w('rain'))
    expect(clear.alpha).toBe(0)
    expect(rain.alpha).toBeGreaterThan(0)
    expect(rain.alpha).toBeLessThanOrEqual(0.2)
  })

  it('雨天总色罩比旧版更暗一点，但仍看得清 —— 不盖住脚边的怪', () => {
    const rain = weatherVeil(w('rain'))
    expect(rain.alpha).toBeGreaterThan(0.2) // 旧版雨罩正好 0.2，湿地面要再压一点
    expect(rain.alpha).toBeLessThanOrEqual(0.32)
    expect(rain.color).toBeLessThanOrEqual(0xffffff)
    expect(rain.color).toBeGreaterThanOrEqual(0)
  })

  it('晴天与未知 id 的 weatherVeil 完全不变', () => {
    expect(weatherVeil(w('clear'))).toEqual({ color: 0x000000, alpha: 0 })
    const bad = ['storm', '__proto__', 'toString'] as unknown as Weather['id'][]
    for (const id of bad) {
      expect(weatherVeil({ id, strength: 1 })).toEqual({ color: 0x000000, alpha: 0 })
    }
  })

  it('雾天仍是亮的雾罩，不被湿意压暗', () => {
    const fog = weatherVeil(w('fog'))
    expect(fog.alpha).toBeGreaterThan(0)
    expect(fog.color).toBeGreaterThan(0xa00000)
  })
})
