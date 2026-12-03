import { describe, expect, it } from 'vitest'
import { gridPathRefs } from '../client/ui/mapScaleCells'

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
