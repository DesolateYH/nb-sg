import { describe, expect, it } from 'vitest'
import { menuOpenTransform } from '../client/ui/menuOpenMotion'

// 变异硬化：入场起点（已耗时 0 时仍在起点，未开始）与坏耗时退化的原位值。
describe('menuOpenMotion 变异硬化', () => {
  it('已耗时恰为 0 时仍在入场起点：下沉 12px、全透明', () => {
    const r = menuOpenTransform(0)
    expect(r.translateY).toBeCloseTo(-12, 9)
    expect(r.alpha).toBeCloseTo(0, 9)
  })

  it('坏耗时退化为原位稳定可见：无位移、不透明度为 1（不超过 1）', () => {
    const r = menuOpenTransform(NaN)
    expect(r.translateY).toBe(0)
    expect(r.alpha).toBeCloseTo(1, 9)
  })
})
