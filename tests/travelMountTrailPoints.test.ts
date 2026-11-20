import { describe, it, expect } from 'vitest'
import { mountTrailPoints } from '../shared/travel'

describe('骑乘拖尾几何 mountTrailPoints', () => {
  it('返回 n 个点，沿朝向反方向拖在身后', () => {
    const pts = mountTrailPoints(100, 200, 0, 4) // 朝正东，拖尾往西
    expect(pts).toHaveLength(4)
    for (let i = 1; i < pts.length; i++) {
      expect(pts[i].x).toBeLessThan(pts[i - 1].x)
      expect(pts[i].y).toBeCloseTo(200, 6)
    }
  })

  it('第一个点就是脚下位置', () => {
    const pts = mountTrailPoints(100, 200, 1.2, 5)
    expect(pts[0].x).toBe(100)
    expect(pts[0].y).toBe(200)
  })

  it('朝正北（facing=-PI/2）时拖尾往南（y 增大）', () => {
    const pts = mountTrailPoints(0, 0, -Math.PI / 2, 3)
    for (let i = 1; i < pts.length; i++) {
      expect(pts[i].y).toBeGreaterThan(pts[i - 1].y)
    }
  })

  it('n<=1 / 非有限入参退化成单点或空，不产 NaN', () => {
    expect(mountTrailPoints(0, 0, 0, 0)).toEqual([])
    expect(mountTrailPoints(0, 0, 0, 1)).toHaveLength(1)
    const nan = mountTrailPoints(NaN, 0, 0, 3)
    expect(nan.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true)
    const inf = mountTrailPoints(0, 0, Infinity, 3)
    expect(inf.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true)
  })

  it('间距固定（等距拖尾），且点间距随 n 不变', () => {
    const a = mountTrailPoints(0, 0, 0, 6)
    const step = 10
    for (let i = 1; i < a.length; i++) {
      expect(a[i - 1].x - a[i].x).toBeCloseTo(step, 6)
    }
  })
})
