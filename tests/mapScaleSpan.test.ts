import { describe, expect, it } from 'vitest'
import { MAP_W } from '../shared/constants'
import { mapSpanFraction, mapSpanText } from '../client/ui/mapScaleSpan'

describe('mapSpanFraction — 一段世界距离占全图宽的比例', () => {
  it('按全图宽 MAP_W 换算，整图为 1', () => {
    expect(mapSpanFraction(MAP_W)).toBe(1)
    expect(mapSpanFraction(MAP_W / 4)).toBe(0.25)
  })

  it('超出全图的距离夹到 1，负数与坏输入为 0', () => {
    expect(mapSpanFraction(MAP_W * 3)).toBe(1)
    expect(mapSpanFraction(-5)).toBe(0)
    expect(mapSpanFraction(NaN)).toBe(0)
    expect(mapSpanFraction(Infinity)).toBe(0)
  })
})

describe('mapSpanText — 「X 步，约占全图的 Y%」', () => {
  it('同时给步数和占比，占比保留一位小数', () => {
    expect(mapSpanText(960)).toBe('960 步，约占全图的 10.0%')
    expect(mapSpanText(0)).toBe('0 步，约占全图的 0.0%')
  })

  it('坏输入返回空串，不画出乱码', () => {
    expect(mapSpanText(NaN)).toBe('')
    expect(mapSpanText(-1)).toBe('')
    expect(mapSpanText(Infinity)).toBe('')
  })
})
