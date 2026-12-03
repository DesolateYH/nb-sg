import { describe, expect, it } from 'vitest'
import { segmentCount } from '../client/ui/mapScaleSegments'

describe('segmentCount — 长路线按整段数切开', () => {
  it('不足整段的尾巴也单算一段（向上取整）', () => {
    expect(segmentCount(1000, 300)).toBe(4)
  })

  it('刚好整除时不多算', () => {
    expect(segmentCount(900, 300)).toBe(3)
  })

  it('路程为 0 或负数时为 0 段', () => {
    expect(segmentCount(0, 300)).toBe(0)
    expect(segmentCount(-50, 300)).toBe(0)
  })

  it('坏输入返回 0', () => {
    expect(segmentCount(NaN, 300)).toBe(0)
    expect(segmentCount(1000, 0)).toBe(0)
    expect(segmentCount(1000, Infinity)).toBe(0)
  })
})
