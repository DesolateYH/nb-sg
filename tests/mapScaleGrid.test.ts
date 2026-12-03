import { describe, expect, it } from 'vitest'
import { gridRef } from '../client/ui/mapScaleGrid'
import { MAP_H, MAP_W } from '../shared/constants'

describe('gridRef — 全图方格编号（列 A-H，行 1-8）', () => {
  it('左上角是 A1，右下角是 H8', () => {
    expect(gridRef(0, 0)).toBe('A1')
    expect(gridRef(MAP_W - 1, MAP_H - 1)).toBe('H8')
  })

  it('按 1200 步一格落格', () => {
    // x=1900 属第 2 列（B），y=3700 属第 4 行
    expect(gridRef(1900, 3700)).toBe('B4')
  })

  it('越出图外的坐标夹回边上的格', () => {
    expect(gridRef(-5, 99999)).toBe('A8')
  })

  it('非有限坐标返回空串', () => {
    expect(gridRef(NaN, 0)).toBe('')
    expect(gridRef(0, Infinity)).toBe('')
  })
})
