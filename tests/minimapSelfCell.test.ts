import { describe, expect, it } from 'vitest'
import { selfCellText } from '../client/ui/minimapSelfCell'
import { GRID_CELL } from '../client/ui/mapScaleGrid'

describe('selfCellText — 小地图常驻的「你在哪一格」读数', () => {
  it('格号加格内九宫方位，如「B4 格 · 格内东北角」', () => {
    // B4 格：列 B（x 在 [1200,2400)），行 4（y 在 [3600,4800)），格内靠东北角
    expect(selfCellText(GRID_CELL * 1.9, GRID_CELL * 3.1)).toBe('B4 格 · 格内东北角')
  })

  it('格心处读作格心', () => {
    expect(selfCellText(GRID_CELL * 0.5, GRID_CELL * 0.5)).toBe('A1 格 · 格内正中')
  })

  it('非有限坐标返回空串，供调用方直接隐藏读数', () => {
    expect(selfCellText(NaN, 0)).toBe('')
    expect(selfCellText(0, -Infinity)).toBe('')
  })
})
