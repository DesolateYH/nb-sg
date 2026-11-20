import { describe, expect, it } from 'vitest'
import { clusterGatherNodes } from '../client/ui/pinCluster'

describe('clusterGatherNodes — 采集点聚合标记', () => {
  const pins = [
    { x: 100, y: 100 }, { x: 108, y: 104 }, { x: 500, y: 500 },
  ]

  it('同一格内的点聚成一簇，给出中心与数量', () => {
    const clusters = clusterGatherNodes(pins, 50)
    expect(clusters).toHaveLength(2)
    const big = clusters.find((c) => c.count === 2)!
    expect(big.x).toBeCloseTo(104)
    expect(big.y).toBeCloseTo(102)
    expect(clusters.find((c) => c.count === 1)!.x).toBeCloseTo(500)
  })

  it('格子越大越容易聚合', () => {
    expect(clusterGatherNodes(pins, 1000)).toHaveLength(1)
    expect(clusterGatherNodes(pins, 1)).toHaveLength(3)
  })

  it('空列表 / 坏 cell 返回空，不画 NaN', () => {
    expect(clusterGatherNodes([], 50)).toEqual([])
    expect(clusterGatherNodes(null as unknown as typeof pins, 50)).toEqual([])
    const bad = clusterGatherNodes([{ x: NaN, y: 1 }], 50)
    expect(bad.every((c) => Number.isFinite(c.x) && Number.isFinite(c.y))).toBe(true)
  })
})
