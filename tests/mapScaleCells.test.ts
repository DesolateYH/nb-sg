import { describe, expect, it } from 'vitest'
import { gridPathRefs, gridPathText, refBandText } from '../client/ui/mapScaleCells'

describe('gridPathRefs — 两格之间的直线经过哪些格', () => {
  it('同一格只有它自己', () => {
    expect(gridPathRefs('A1', 'A1')).toEqual(['A1'])
  })

  it('同一行向东，依次经过每一格', () => {
    expect(gridPathRefs('A1', 'C1')).toEqual(['A1', 'B1', 'C1'])
  })

  it('斜向对角线逐格前进，首尾都算在内', () => {
    expect(gridPathRefs('A1', 'C3')).toEqual(['A1', 'B2', 'C3'])
  })

  it('横向跨得远时按比例取各列所在的行', () => {
    expect(gridPathRefs('A1', 'D2')).toEqual(['A1', 'B1', 'C2', 'D2'])
  })

  it('非法编号返回空数组', () => {
    expect(gridPathRefs('Z9', 'A1')).toEqual([])
    expect(gridPathRefs('A1', 42)).toEqual([])
  })
})

describe('refBandText — 某一格中心落在哪一带', () => {
  it('竹林中心的格写「E5 位于竹林」', () => {
    // 全图中心所在的 E5 格中心就在中心村一带（竹林）
    expect(refBandText('E5')).toBe('E5 位于竹林')
  })

  it('非法编号返回空串', () => {
    expect(refBandText('Z9')).toBe('')
  })
})

describe('gridPathText — 「A1 → C1，途经 B1」', () => {
  it('写出起止格与中间途经的格', () => {
    expect(gridPathText('A1', 'C1')).toBe('A1 → C1，途经 B1')
  })

  it('相邻两格说明没有途经格，同一格单独说明', () => {
    expect(gridPathText('A1', 'B1')).toBe('A1 → B1，相邻无途经格')
    expect(gridPathText('A1', 'A1')).toBe('A1 同格')
  })

  it('非法编号返回空串', () => {
    expect(gridPathText('Z9', 'A1')).toBe('')
  })
})
