import { describe, it, expect } from 'vitest'
import { FERRY_ROUTES } from '../shared/world/coastline'
import { bandBounds, bandOf, bandLabel, inBand } from '../shared/world/wuxia/ferryDistanceTier'

describe('航程分档', () => {
  it('分档边界由源表现算且有限', () => {
    const b = bandBounds()
    expect(Number.isFinite(b.min)).toBe(true)
    expect(Number.isFinite(b.max)).toBe(true)
  })
  it('下界落低档、上界落高档', () => {
    const b = bandBounds()
    expect(bandOf(b.min)).toBe('low')
    expect(bandOf(b.max)).toBe('high')
  })
  it('坏值落低档，文案三档固定', () => {
    expect(bandOf(NaN)).toBe('low')
    expect(bandOf(Infinity)).toBe('low')
    expect(bandOf('3' as unknown)).toBe('low')
    const b = bandBounds()
    expect(bandLabel(b.min)).toBe('寻常')
    expect(bandLabel(b.min + (b.max - b.min) / 2)).toBe('进阶')
    expect(bandLabel(b.max)).toBe('上乘')
  })
  it('inBand 只认合法档名', () => {
    const b = bandBounds()
    expect(inBand(b.min, 'low')).toBe(true)
    expect(inBand(b.min, 'bogus')).toBe(false)
    expect(inBand(b.min, null)).toBe(false)
  })
})
