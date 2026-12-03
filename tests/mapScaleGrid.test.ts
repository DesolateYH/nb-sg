import { describe, expect, it } from 'vitest'
import { GRID_CELL, gridCaptionText, gridCenter, gridLegendText, gridRef, gridSpanText, mapSizeText, neighborRefs } from '../client/ui/mapScaleGrid'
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

describe('gridCenter — 方格编号反查中心点', () => {
  it('A1 的中心在第一格正中，H8 的中心在末格正中', () => {
    expect(gridCenter('A1')).toEqual({ x: GRID_CELL / 2, y: GRID_CELL / 2 })
    expect(gridCenter('H8')).toEqual({ x: 7 * GRID_CELL + GRID_CELL / 2, y: 7 * GRID_CELL + GRID_CELL / 2 })
  })

  it('任一格的中心反查回的仍是同一个编号', () => {
    for (const col of 'ABCDEFGH') {
      for (let row = 1; row <= 8; row++) {
        const ref = `${col}${row}`
        const c = gridCenter(ref)
        expect(c).not.toBeNull()
        expect(gridRef(c!.x, c!.y)).toBe(ref)
      }
    }
  })

  it('格式不对或不是字符串返回 null', () => {
    expect(gridCenter('Z9')).toBeNull()
    expect(gridCenter('a1')).toBeNull()
    expect(gridCenter('A0')).toBeNull()
    expect(gridCenter('A10')).toBeNull()
    expect(gridCenter(42)).toBeNull()
  })
})

describe('gridSpanText — 一段距离约等于几格', () => {
  it('按 1200 步一格换算，保留一位小数', () => {
    expect(gridSpanText(2400)).toBe('约 2.0 格')
    expect(gridSpanText(1800)).toBe('约 1.5 格')
  })

  it('负数与坏输入返回空串', () => {
    expect(gridSpanText(-1)).toBe('')
    expect(gridSpanText(NaN)).toBe('')
  })
})

describe('neighborRefs — 相邻的格号', () => {
  it('角上的格只有三个邻格，按行优先排列', () => {
    expect(neighborRefs('A1')).toEqual(['B1', 'A2', 'B2'])
  })

  it('中间的格有八个邻格', () => {
    expect(neighborRefs('E5')).toHaveLength(8)
    expect(neighborRefs('E5')).not.toContain('E5')
  })

  it('非法编号返回空数组', () => {
    expect(neighborRefs('Z9')).toEqual([])
  })
})

describe('gridCaptionText — 「B4 格 · 位于全图西部」', () => {
  it('把格号与九宫方位合成一句', () => {
    expect(gridCaptionText(1900, 3700)).toBe('B4 格 · 位于全图西部')
    expect(gridCaptionText(4800, 4800)).toBe('E5 格 · 位于全图中部')
  })

  it('非有限坐标返回空串', () => {
    expect(gridCaptionText(NaN, 0)).toBe('')
  })
})

describe('mapSizeText — 全图规模一句话', () => {
  it('写出全图边长与方格数', () => {
    expect(mapSizeText()).toBe(`全图 ${MAP_W} 步见方，共 8×8 格`)
  })
})

describe('gridLegendText — 方格图例', () => {
  it('写出一格的步数与列行的编号范围', () => {
    expect(gridLegendText()).toBe('每格 1200 步，列 A–H，行 1–8')
  })
})
