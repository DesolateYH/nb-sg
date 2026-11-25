import { describe, it, expect } from 'vitest'
import { pavingRadiusAt, pavingOutline } from '../client/render/pavingCurve'
import { CENTER_X, CENTER_Y } from '../shared/constants'

describe('pavingRadiusAt 极值与溢出守门', () => {
  it('角度乘法溢出成无穷时不产出 NaN，回退中性半径', () => {
    for (const huge of [1e308, Number.MAX_VALUE, -1e308, -Number.MAX_VALUE]) {
      expect(Number.isFinite(pavingRadiusAt(huge))).toBe(true)
      expect(pavingRadiusAt(huge)).toBe(208)
    }
    // 中等有限角度仍走原公式，不能因为加了守门被一刀切成 208
    const a = 1e6
    expect(pavingRadiusAt(a)).toBe(208 + Math.sin(a * 3 + 1.4) * 26 + Math.sin(a * 7 - 0.5) * 14)
  })

  it('极大有限中心仍给出 40 个有限点，半径有界不会把坐标推成无穷', () => {
    for (const [cx, cy] of [
      [Number.MAX_VALUE, 0], [0, Number.MAX_VALUE],
      [1e308, 1e308], [-Number.MAX_VALUE, -Number.MAX_VALUE],
    ]) {
      const pts = pavingOutline(40, cx, cy)
      expect(pts).toHaveLength(40)
      expect(pts.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true)
      expect(pts.every((p) => Number.isFinite(p.x - cx) && Number.isFinite(p.y - cy))).toBe(true)
    }
  })

  it('真实中心坐标下轮廓仍精确、有界、点数正确', () => {
    const pts = pavingOutline(40, CENTER_X, CENTER_Y)
    expect(pts).toHaveLength(40)
    expect(pts[0]).toEqual({ x: CENTER_X + pavingRadiusAt(0), y: CENTER_Y })
    expect(pts.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true)
    expect(Math.max(...pts.map((p) => Math.hypot(p.x - CENTER_X, p.y - CENTER_Y)))).toBeLessThan(300)
  })
})
