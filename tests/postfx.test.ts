import { describe, it, expect } from 'vitest'
import { GRADE, GRADE_LIMITS, warmMatrix } from '../client/render/postfx'

describe('调色参数', () => {
  it('每一项都落在合法区间里 —— 手滑一个数就能把画面调到不可用', () => {
    for (const k of Object.keys(GRADE_LIMITS) as (keyof typeof GRADE)[]) {
      const [lo, hi] = GRADE_LIMITS[k]
      expect(GRADE[k], k).toBeGreaterThanOrEqual(lo)
      expect(GRADE[k], k).toBeLessThanOrEqual(hi)
    }
  })

  it('区间表与参数表的键完全对上 —— 新加参数必须同时加约束', () => {
    expect(Object.keys(GRADE_LIMITS).sort()).toEqual(Object.keys(GRADE).sort())
  })

  it('摄像机上不挂泛光 —— 大白天的俯视场景加泛光会整片糊成雾', () => {
    expect(Object.keys(GRADE).some((k) => k.startsWith('bloom'))).toBe(false)
  })
})

describe('warmMatrix', () => {
  it('是 4×5 的色彩矩阵', () => {
    expect(warmMatrix(0.1)).toHaveLength(20)
  })

  it('k = 0 是恒等矩阵 —— 不偏色时必须一个像素都不动', () => {
    expect(warmMatrix(0)).toEqual([
      1, 0, 0, 0, 0,
      0, 1, 0, 0, 0,
      0, 0, 1, 0, 0,
      0, 0, 0, 1, 0,
    ])
  })

  it('正的 k 抬红压蓝，绿不动 —— 这就是「偏暖」', () => {
    const m = warmMatrix(0.2)
    expect(m[0]).toBeGreaterThan(1)      // R←R
    expect(m[6]).toBe(1)                 // G←G
    expect(m[12]).toBeLessThan(1)        // B←B
  })

  it('负的 k 反过来偏冷', () => {
    const m = warmMatrix(-0.2)
    expect(m[0]).toBeLessThan(1)
    expect(m[12]).toBeGreaterThan(1)
  })

  it('不动 alpha，也不引入通道间串色', () => {
    const m = warmMatrix(0.25)
    expect(m[18]).toBe(1)
    // 对角线与最后一列之外全是 0
    const keep = new Set([0, 6, 12, 18])
    m.forEach((v, i) => {
      if (keep.has(i) || i % 5 === 4) return
      expect(v, `第 ${i} 项`).toBe(0)
    })
  })

  it('通道系数不会被推成负数 —— 负系数会让高光翻成反色', () => {
    for (const k of [-0.3, -0.1, 0, 0.1, 0.3]) {
      const m = warmMatrix(k)
      expect(m[0]).toBeGreaterThan(0)
      expect(m[12]).toBeGreaterThan(0)
    }
  })
})
