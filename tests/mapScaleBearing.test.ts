import { describe, expect, it } from 'vitest'
import { bearingDistanceText } from '../client/ui/mapScaleBearing'

describe('bearingDistanceText — 方位与距离合成一句', () => {
  it('方位在前、距离在后，距离按 hypot 取整为步', () => {
    expect(bearingDistanceText(100, -100)).toBe('东北方 141 步')
    expect(bearingDistanceText(0, 320)).toBe('南方 320 步')
    expect(bearingDistanceText(-300, 0)).toBe('西方 300 步')
  })

  it('几乎原地时没有方位，只报距离', () => {
    expect(bearingDistanceText(0, 0)).toBe('0 步')
    expect(bearingDistanceText(0.001, 0.001)).toBe('0 步')
  })

  it('坏输入与距离溢出返回空串，不画出乱码', () => {
    expect(bearingDistanceText(NaN, 1)).toBe('')
    expect(bearingDistanceText(1, Infinity)).toBe('')
    expect(bearingDistanceText(1.7e308, 1.7e308)).toBe('')
  })
})
