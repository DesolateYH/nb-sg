import { describe, it, expect } from 'vitest'
import {
  SUN_X, SUN_Y, litColor, daylightAt, litColorAt,
} from '../client/render/light'

describe('daylightAt — 昼夜光色（demo 自创，不改光向）', () => {
  it('正午不偏色、亮度为基准 1', () => {
    expect(daylightAt(0)).toEqual({ ambient: 1, warmth: 0 })
    expect(daylightAt(1)).toEqual(daylightAt(0))
  })

  it('黄昏偏暖、深夜偏冷，夜里更暗但不黑', () => {
    const dusk = daylightAt(0.5)
    const night = daylightAt(0.84)
    expect(dusk.warmth).toBeGreaterThan(0)
    expect(night.warmth).toBeLessThan(0)
    expect(night.ambient).toBeLessThan(1)
    expect(night.ambient).toBeGreaterThan(0.5)
  })

  it('连续、有界，相邻帧不跳', () => {
    let prev = daylightAt(0)
    for (let t = 0.001; t <= 1; t += 0.001) {
      const v = daylightAt(t)
      expect(v.ambient).toBeGreaterThanOrEqual(0.5)
      expect(v.ambient).toBeLessThanOrEqual(1)
      expect(v.warmth).toBeGreaterThanOrEqual(-0.2)
      expect(v.warmth).toBeLessThanOrEqual(0.2)
      expect(Math.abs(v.ambient - prev.ambient)).toBeLessThan(0.02)
      expect(Math.abs(v.warmth - prev.warmth)).toBeLessThan(0.02)
      prev = v
    }
  })

  it('非有限时刻退化成正午，不产出 NaN 光色', () => {
    expect(daylightAt(NaN)).toEqual(daylightAt(0))
    expect(daylightAt(Infinity)).toEqual(daylightAt(0))
    expect(daylightAt(-Infinity)).toEqual(daylightAt(0))
  })
})

describe('litColorAt — 按时刻着色的面', () => {
  it('正午与 litColor 逐字相同 —— 不破坏既有画法', () => {
    for (const [nx, ny] of [[SUN_X, SUN_Y], [-SUN_X, -SUN_Y], [0, 0]]) {
      expect(litColorAt(0x7c7669, nx, ny, 0)).toBe(litColor(0x7c7669, nx, ny))
    }
  })

  it('夜里更暗，但受光面仍比背光面亮 —— 光向没有跟着天色转', () => {
    const base = 0x7c7669
    const litNight = litColorAt(base, SUN_X, SUN_Y, 0.84)
    const backNight = litColorAt(base, -SUN_X, -SUN_Y, 0.84)
    const litDay = litColorAt(base, SUN_X, SUN_Y, 0)
    const ch = (c: number, sh: number) => (c >> sh) & 0xff
    expect(ch(litNight, 16) + ch(litNight, 8) + ch(litNight, 0))
      .toBeLessThan(ch(litDay, 16) + ch(litDay, 8) + ch(litDay, 0))
    for (let s = 0; s < 3; s++) expect(ch(litNight, s * 8)).toBeGreaterThan(ch(backNight, s * 8))
  })

  it('黄昏偏暖：红胜过蓝；深夜偏冷：蓝胜过红（中性灰基色）', () => {
    const gray = 0x808080
    const r = (c: number) => (c >> 16) & 0xff
    const b = (c: number) => c & 0xff
    expect(r(litColorAt(gray, SUN_X, SUN_Y, 0.5)))
      .toBeGreaterThan(b(litColorAt(gray, SUN_X, SUN_Y, 0.5)))
    expect(b(litColorAt(gray, SUN_X, SUN_Y, 0.84)))
      .toBeGreaterThan(r(litColorAt(gray, SUN_X, SUN_Y, 0.84)))
  })

  it('三通道始终是合法 24 位整数，非有限入参也不产出 NaN 色', () => {
    for (const t of [0, 0.5, 0.84, NaN, Infinity]) {
      for (const c of [0x000000, 0x7c7669, 0xffffff, NaN]) {
        const v = litColorAt(c, SUN_X, SUN_Y, t, 0.4)
        expect(Number.isInteger(v)).toBe(true)
        expect(v).toBeGreaterThanOrEqual(0)
        expect(v).toBeLessThanOrEqual(0xffffff)
      }
    }
  })
})
