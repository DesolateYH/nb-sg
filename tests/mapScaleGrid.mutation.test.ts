import { describe, expect, it } from 'vitest'
import { gridCenter, gridSpanText, neighborRefs } from '../client/ui/mapScaleGrid'

// 变异硬化：编号正则的行上界（8 而非 9）、列字母偏移（A 为 0）、邻格出界判定（含等于）、距离下界 0。
describe('mapScaleGrid 变异硬化', () => {
  it('行号上界为 8：A9 不是合法编号', () => {
    expect(gridCenter('A9')).toBeNull()
  })

  it('列字母 A 对应第 0 列，中心在 (600, 600)', () => {
    expect(gridCenter('A1')).toEqual({ x: 600, y: 600 })
  })

  it('西北角的邻格只剩三个，出界的不算', () => {
    expect(neighborRefs('A1')).toEqual(['B1', 'A2', 'B2'])
  })

  it('东南角的邻格只剩三个，边界行列（第 8 行/第 H 列）不越界', () => {
    expect(neighborRefs('H8')).toEqual(['G7', 'H7', 'G8'])
  })

  it('距离为 0 时报「约 0.0 格」，小数距离按真实比较', () => {
    expect(gridSpanText(0)).toBe('约 0.0 格')
    expect(gridSpanText(600)).toBe('约 0.5 格')
  })
})
