import { describe, expect, it } from 'vitest'
import { cellInnerText } from '../client/ui/mapScaleCellInner'
import { GRID_CELL, gridRef } from '../client/ui/mapScaleGrid'

describe('cellInnerText — 格内九宫方位（每格三等分）', () => {
  it('格的四角与四边中点、中心各落在正确的名字上', () => {
    const c = GRID_CELL // B2 格的左上角 = (1200, 1200)
    const at = (fx: number, fy: number) => cellInnerText(c + fx * GRID_CELL, c + fy * GRID_CELL)
    expect(at(0.1, 0.1)).toBe('格内西北角')
    expect(at(0.5, 0.1)).toBe('格内北边')
    expect(at(0.9, 0.1)).toBe('格内东北角')
    expect(at(0.1, 0.5)).toBe('格内西边')
    expect(at(0.5, 0.5)).toBe('格内正中')
    expect(at(0.9, 0.5)).toBe('格内东边')
    expect(at(0.1, 0.9)).toBe('格内西南角')
    expect(at(0.5, 0.9)).toBe('格内南边')
    expect(at(0.9, 0.9)).toBe('格内东南角')
  })

  it('三等分的分界按左闭右开：恰好 1/3 处落在中间一档', () => {
    expect(cellInnerText(GRID_CELL / 3 - 1, GRID_CELL / 2)).toBe('格内西边')
    expect(cellInnerText(GRID_CELL / 3, GRID_CELL / 2)).toBe('格内正中')
  })

  it('同一格内的任一点，格号与 gridRef 给出的格一致（只看格内偏移）', () => {
    // 取格 H8 内的一点：格号应是 H8，格内位置应是东南角
    const x = 7 * GRID_CELL + GRID_CELL * 0.95
    const y = 7 * GRID_CELL + GRID_CELL * 0.95
    expect(gridRef(x, y)).toBe('H8')
    expect(cellInnerText(x, y)).toBe('格内东南角')
  })

  it('越出全图的坐标夹回边上的格，格内位置也夹到边上', () => {
    // x 远在图右侧：夹回最右列，格内偏移夹到 1（东边）
    expect(cellInnerText(1e6, 0.1)).toBe('格内东北角')
    // x 在图左侧：夹回最左列，格内偏移夹到 0（西边）
    expect(cellInnerText(-500, 0.1)).toBe('格内西北角')
  })

  it('非有限坐标返回空串', () => {
    expect(cellInnerText(NaN, 0)).toBe('')
    expect(cellInnerText(0, Infinity)).toBe('')
  })
})
