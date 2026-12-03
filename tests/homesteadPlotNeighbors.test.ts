import { describe, expect, it } from 'vitest'
import { plotNeighbors } from '../shared/homestead/plotNeighbors'

describe('homesteadPlotNeighbors 相邻地块', () => {
  it('角上的地块只有两个方向有邻居，越界方向不列出', () => {
    // 甲1 在左上角：北、西越界，只剩南（甲2）与东（乙1）
    expect(plotNeighbors(0, 0)).toEqual([
      { dir: '南', label: '甲2' },
      { dir: '东', label: '乙1' },
    ])
  })

  it('中间的地块四个方向都有邻居，顺序为北、南、西、东', () => {
    const n = plotNeighbors(3, 3)
    expect(n.map((x) => x.dir)).toEqual(['北', '南', '西', '东'])
    expect(n[0].label).toBe('丁3')
    expect(n[3].label).toBe('戊4')
  })

  it('非法坐标给空数组', () => {
    expect(plotNeighbors(1.5, 0)).toEqual([])
    expect(plotNeighbors(Number.NaN, 0)).toEqual([])
  })
})
