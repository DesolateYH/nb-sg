import { describe, it, expect } from 'vitest'
import { aerialHaze, aerialTint } from '../client/render/aerial'

describe('aerialHaze — 空气透视浓度（demo 自创，无官方数值）', () => {
  it('远处最多、近处为零 —— depth 0 最后，1 最前', () => {
    expect(aerialHaze(0)).toBeCloseTo(0.28, 9)
    expect(aerialHaze(1)).toBe(0)
  })

  it('单调递减，且被夹在 0..0.28', () => {
    let prev = Infinity
    for (let d = -0.5; d <= 1.5; d += 0.05) {
      const v = aerialHaze(d)
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(0.28 + 1e-9)
      expect(v).toBeLessThanOrEqual(prev + 1e-9)
      prev = v
    }
  })

  it('非有限深度退化成无雾 —— NaN 不该把整根竹子染成怪色', () => {
    expect(aerialHaze(NaN)).toBe(0)
    expect(aerialHaze(Infinity)).toBe(0)
    expect(aerialHaze(-Infinity)).toBe(0)
  })
})

describe('aerialTint — 往雾色靠的远景着色', () => {
  it('近处原色不动', () => {
    expect(aerialTint(0x5f8a44, 1)).toBe(0x5f8a44)
    expect(aerialTint(0x7ba14e, 1)).toBe(0x7ba14e)
  })

  it('远处更浅更偏蓝 —— 这是「一层比一层远」的唯一线索', () => {
    const near = aerialTint(0x5f8a44, 1)
    const far = aerialTint(0x5f8a44, 0)
    const ch = (c: number, sh: number) => (c >> sh) & 0xff
    expect(ch(far, 16)).toBeGreaterThan(ch(near, 16))
    expect(ch(far, 0)).toBeGreaterThan(ch(near, 0))
  })

  it('三通道始终是合法 0..255 整数', () => {
    for (const c of [0x000000, 0xffffff, 0x5f8a44]) {
      for (const d of [0, 0.25, 0.5, 0.75, 1]) {
        const v = aerialTint(c, d)
        expect(Number.isInteger(v)).toBe(true)
        expect(v).toBeGreaterThanOrEqual(0)
        expect(v).toBeLessThanOrEqual(0xffffff)
      }
    }
  })

  it('非有限颜色/深度退化成原色，不产出 NaN 颜色', () => {
    expect(aerialTint(0x5f8a44, NaN)).toBe(0x5f8a44)
    expect(aerialTint(NaN, 0)).toBe(0)
    expect(Number.isFinite(aerialTint(Infinity, 0))).toBe(true)
  })
})
