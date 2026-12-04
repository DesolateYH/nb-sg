import { describe, expect, it } from 'vitest'
import { clusterGatherNodes } from '../client/ui/pinCluster'

// 变异硬化：聚合格宽的守卫（0 与非有限都是坏值，必须整体返回空），以及节点数组非法时不抛错。
describe('pinCluster 变异硬化', () => {
  it('格宽为 0 时不聚合，返回空数组', () => {
    expect(clusterGatherNodes([{ x: 1, y: 1 }], 0)).toEqual([])
  })

  it('格宽为 NaN 或节点不是数组时返回空数组，不抛错', () => {
    expect(clusterGatherNodes([{ x: 1, y: 1 }], NaN)).toEqual([])
    expect(clusterGatherNodes(null as unknown as { x: number; y: number }[], 10)).toEqual([])
  })
})
