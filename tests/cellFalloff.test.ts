import { describe, it, expect } from 'vitest'
import { cellFalloff } from '../client/render/noise'

describe('cellFalloff', () => {
  it('斑心是 1，边界是 0', () => {
    expect(cellFalloff(0, 0, 100, 60)).toBe(1)
    expect(cellFalloff(100, 0, 100, 60)).toBeCloseTo(0, 12)
    expect(cellFalloff(0, 60, 100, 60)).toBeCloseTo(0, 12)
  })

  it('斑外一律是 0，不出负数 —— 负概率会让 rng > w 恒成立，整片消失', () => {
    for (const [dx, dy] of [[200, 0], [0, 300], [150, 90], [1e6, 1e6]]) {
      expect(cellFalloff(dx, dy, 100, 60)).toBe(0)
    }
  })

  it('沿任一方向单调下降', () => {
    let prev = cellFalloff(0, 0, 100, 60)
    for (let d = 5; d <= 100; d += 5) {
      const cur = cellFalloff(d, 0, 100, 60)
      expect(cur).toBeLessThanOrEqual(prev)
      prev = cur
    }
  })

  it('椭圆等值线 —— 归一化距离相同的点权重相同', () => {
    expect(cellFalloff(50, 0, 100, 60)).toBeCloseTo(cellFalloff(0, 30, 100, 60), 12)
  })

  it('中心附近下降慢、边缘急 —— 这才是「中间成片、边上零星」', () => {
    // 1 - r² 的性质：走一半半径只掉 25%，走到 0.9 掉 81%
    expect(cellFalloff(50, 0, 100, 60)).toBeCloseTo(0.75, 12)
    expect(cellFalloff(90, 0, 100, 60)).toBeCloseTo(0.19, 12)
    // 线性衰减会是 0.5 / 0.1，密度梯度均匀，看着像刷了一层渐变
    expect(cellFalloff(50, 0, 100, 60)).toBeGreaterThan(0.5)
  })

  it('对称：四个象限权重相同', () => {
    const v = cellFalloff(30, 20, 100, 60)
    expect(cellFalloff(-30, 20, 100, 60)).toBeCloseTo(v, 12)
    expect(cellFalloff(30, -20, 100, 60)).toBeCloseTo(v, 12)
    expect(cellFalloff(-30, -20, 100, 60)).toBeCloseTo(v, 12)
  })

  it('半径为 0 或负时返回 0，不产生 NaN', () => {
    expect(cellFalloff(0, 0, 0, 60)).toBe(0)
    expect(cellFalloff(0, 0, 100, 0)).toBe(0)
    expect(cellFalloff(0, 0, -5, 60)).toBe(0)
  })

  it('dx/dy 非有限值时返回 0，不让 NaN 毒化绘制概率', () => {
    expect(cellFalloff(NaN, 0, 100, 60)).toBe(0)
    expect(cellFalloff(0, NaN, 100, 60)).toBe(0)
    expect(cellFalloff(Infinity, 0, 100, 60)).toBe(0)
    expect(cellFalloff(0, -Infinity, 100, 60)).toBe(0)
    expect(cellFalloff(NaN, NaN, 100, 60)).toBe(0)
  })

  it('落在 0..1', () => {
    for (let dx = -150; dx <= 150; dx += 7) {
      for (let dy = -100; dy <= 100; dy += 7) {
        const v = cellFalloff(dx, dy, 100, 60)
        expect(v).toBeGreaterThanOrEqual(0)
        expect(v).toBeLessThanOrEqual(1)
      }
    }
  })
})
