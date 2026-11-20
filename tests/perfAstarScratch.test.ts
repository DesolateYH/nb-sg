import { describe, it, expect, vi } from 'vitest'
import { aStar, type Grid } from '../shared/pathfind'

/**
 * 性能：9600 地图的寻路格是 300×300 = 90000，aStar 每次调用都 new 三块
 * 这么长的 typed array（两块 Int32Array + 一块 Uint8Array），右键连点移动时
 * 每帧都在制造 ~1MB 垃圾。改成按 n 复用 scratch，并在每次调用前清零。
 *
 * 用 stub 全局构造函数数「分配了几次」，不测墙上时间。
 */
function grid(w: number, h: number): Grid {
  return { w, h, cells: new Uint8Array(w * h).fill(1) }
}

describe('aStar 复用 scratch 缓冲', () => {
  it('同样大小的网格连算两次，Int32Array 只分配第一次的那两块，结果相同', () => {
    const RealInt32 = Int32Array
    let allocations = 0
    class CountingInt32 extends RealInt32 {
      constructor(length: number) {
        super(length)
        allocations++
      }
    }
    vi.stubGlobal('Int32Array', CountingInt32)
    try {
      const g = grid(24, 24)
      const before = allocations
      const first = aStar(g, 0, 0, 23, 23)
      const afterFirst = allocations - before
      const second = aStar(g, 0, 0, 23, 23)
      const afterSecond = allocations - before

      expect(afterFirst).toBe(2)
      // 复用后第二次不该再分配任何 Int32Array
      expect(afterSecond).toBe(2)
      expect(second).toEqual(first)
      expect(second.length).toBeGreaterThan(0)
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('复用前会把 scratch 清零：第二次换成更短的起点也不会残留上次标记', () => {
    const g = grid(16, 16)
    const longPath = aStar(g, 0, 0, 15, 15)
    expect(longPath.length).toBeGreaterThan(0)
    // 同一块 scratch 上跑一个相邻短路径；若 gScore/closed 没清零，结果会脏
    const shortPath = aStar(g, 8, 8, 9, 9)
    // 对角代价 14、启发式 0，f=14 优于先弹出的正交邻居 f=20
    expect(shortPath).toEqual([{ cx: 9, cy: 9 }])
  })
})
