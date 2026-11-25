import { describe, it, expect } from 'vitest'
import { pavingRadiusAt, pavingOutline } from '../client/render/pavingCurve'

describe('pavingRadiusAt 石铺边界曲线', () => {
  it('有限角度逐位保持旧公式，周期 2π 且读数有界', () => {
    const expect0 = 208 + Math.sin(1.4) * 26 + Math.sin(-0.5) * 14
    expect(pavingRadiusAt(0)).toBe(expect0)
    for (const a of [-Math.PI, -1, 0, 0.7, Math.PI, 9]) {
      expect(pavingRadiusAt(a)).toBe(208 + Math.sin(a * 3 + 1.4) * 26 + Math.sin(a * 7 - 0.5) * 14)
      expect(pavingRadiusAt(a)).toBeGreaterThan(160)
      expect(pavingRadiusAt(a)).toBeLessThan(260)
      expect(pavingRadiusAt(a + Math.PI * 2)).toBeCloseTo(pavingRadiusAt(a), 10)
    }
  })

  it('非有限角度回退到中性半径，绝不产出 NaN', () => {
    for (const bad of [NaN, Infinity, -Infinity]) {
      expect(pavingRadiusAt(bad)).toBe(208)
      expect(Number.isFinite(pavingRadiusAt(bad))).toBe(true)
    }
  })

  it('轮廓按步数均匀取角，点数与坐标都有界，坏步数给空', () => {
    const pts = pavingOutline(40, 1, 2)
    expect(pts).toHaveLength(40)
    expect(pts[0]).toEqual({ x: 1 + pavingRadiusAt(0), y: 2 })
    expect(pts.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true)
    expect(pavingOutline(40, 1, 2)).toEqual(pts)
    for (const bad of [0, 1, 2.5, NaN, Infinity, -3]) expect(pavingOutline(bad, 1, 2)).toEqual([])
    expect(pavingOutline(40, NaN, 2)).toEqual([])
  })
})
