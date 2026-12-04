import { describe, expect, it } from 'vitest'
import { mapHeadlineText } from '../client/ui/mapScaleHeadline'

// 变异硬化：尺寸的非有限守卫要同时挡住宽与高、取整后为 1 的尺寸要照常输出、取整前 <1 的小数尺寸要按 0.5→1 取整。
describe('mapScaleHeadline 变异硬化', () => {
  it('宽或高任一非有限时整句为空串', () => {
    expect(mapHeadlineText(NaN, 9600)).toBe('')
    expect(mapHeadlineText(9600, Infinity)).toBe('')
  })

  it('取整前为 0.5 的宽按四舍五入成 1 步，照常输出尺寸', () => {
    expect(mapHeadlineText(0.5, 9600).startsWith('全图 1 × 9600 步')).toBe(true)
  })

  it('取整后为 1 的尺寸是合法尺寸，取整后为 0 才整句不输出', () => {
    expect(mapHeadlineText(1, 9600).startsWith('全图 1 × 9600 步')).toBe(true)
    expect(mapHeadlineText(0.4, 9600)).toBe('')
  })
})
