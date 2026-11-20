import { describe, it, expect, vi } from 'vitest'
import { nearestWalkable, type Grid } from '../shared/pathfind'

/**
 * 性能：nearestWalkable 每次 BFS 都 new Uint8Array(w*h) 当 seen、再建 queue。
 * 点到墙上是常见操作（右键点建筑），连点时会反复分配 ~90KB 标记位图。
 * 改成按网格大小复用 scratch，每次调用前清零。用 stub 计数分配次数。
 */
describe('nearestWalkable 复用 BFS scratch', () => {
  it('同样大小的网格连算两次，Uint8Array 只分配第一次的那一块', () => {
    const RealU8 = Uint8Array
    let allocations = 0
    class CountingU8 extends RealU8 {
      constructor(length: number) {
        super(length)
        allocations++
      }
    }
    const cells = new RealU8(10 * 10).fill(1)
    cells[0] = 0 // (0,0) 不可通行，强制走 BFS
    const g: Grid = { w: 10, h: 10, cells }

    vi.stubGlobal('Uint8Array', CountingU8)
    try {
      const first = nearestWalkable(g, 0, 0)
      const afterFirst = allocations
      const second = nearestWalkable(g, 0, 0)
      expect(afterFirst).toBe(1)
      expect(allocations).toBe(1)
      expect(second).toEqual(first)
      expect(first).toEqual({ cx: 1, cy: 0 })
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('复用前清零：第二次从不同阻塞点出发仍找到正确邻格', () => {
    const cells = new Uint8Array(10 * 10).fill(1)
    cells[0] = 0
    cells[1] = 0
    const g: Grid = { w: 10, h: 10, cells }
    expect(nearestWalkable(g, 0, 0)).toEqual({ cx: 1, cy: 1 })
    expect(nearestWalkable(g, 0, 0)).toEqual({ cx: 1, cy: 1 })
  })
})
