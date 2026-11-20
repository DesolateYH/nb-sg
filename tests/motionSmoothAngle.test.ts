import { describe, expect, it } from 'vitest'
import { lerpAngle } from '../client/net/motionSmooth'

describe('lerpAngle — 朝向最短弧插值', () => {
  it('普通夹角按 t 线性插值', () => {
    expect(lerpAngle(0, Math.PI / 2, 0.5)).toBeCloseTo(Math.PI / 4, 6)
    expect(lerpAngle(0, 1, 0.25)).toBeCloseTo(0.25, 6)
  })

  it('跨越 ±π 接缝时走短边，不绕一整圈', () => {
    // 179° → -179°：短边是 +2°，中点应仍在 180° 附近而不是 0°
    const mid = lerpAngle(Math.PI - 0.02, -Math.PI + 0.02, 0.5)
    expect(Math.cos(mid)).toBeCloseTo(-1, 3)
    expect(Math.abs(Math.sin(mid))).toBeLessThan(0.05)
  })

  it('反向跨接缝同样走短边', () => {
    const mid = lerpAngle(-Math.PI + 0.02, Math.PI - 0.02, 0.5)
    expect(Math.cos(mid)).toBeCloseTo(-1, 3)
  })

  it('t=0 留在起点，t=1 到达终点（模 2π 等价）', () => {
    expect(lerpAngle(0.3, 2, 0)).toBeCloseTo(0.3, 6)
    expect(Math.cos(lerpAngle(0.3, 2, 1))).toBeCloseTo(Math.cos(2), 6)
    expect(Math.sin(lerpAngle(0.3, 2, 1))).toBeCloseTo(Math.sin(2), 6)
  })

  it('t 被夹到 [0,1]', () => {
    expect(lerpAngle(0, 1, -5)).toBeCloseTo(0, 6)
    expect(lerpAngle(0, 1, 5)).toBeCloseTo(1, 6)
  })

  it('非有限朝向退到另一端的有限值，两端都坏退 0；坏 t 不移动', () => {
    expect(lerpAngle(NaN, 1, 0.5)).toBe(1)
    expect(lerpAngle(1, Infinity, 0.5)).toBe(1)
    expect(lerpAngle(NaN, NaN, 0.5)).toBe(0)
    expect(lerpAngle(0.3, 1, NaN)).toBeCloseTo(0.3, 6)
    expect(lerpAngle(0.3, 1, Infinity)).toBeCloseTo(0.3, 6)
  })

  it('极大的有限朝向仍产出有限值', () => {
    const out = lerpAngle(1e9, -1e9, 0.5)
    expect(Number.isFinite(out)).toBe(true)
  })
})
