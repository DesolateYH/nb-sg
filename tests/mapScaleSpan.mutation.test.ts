import { describe, expect, it } from 'vitest'
import { MAP_W } from '../shared/constants'
import { mapSpanFraction } from '../client/ui/mapScaleSpan'

// 变异硬化：不足 1 步的小数距离仍按真实比例计，不能被下界 <=1 抬成 0。
describe('mapScaleSpan 变异硬化', () => {
  it('小于 1 步的正距离按真实比例计（0.5 步占全图宽的 0.5/9600）', () => {
    expect(mapSpanFraction(0.5)).toBeCloseTo(0.5 / MAP_W, 12)
  })
})
