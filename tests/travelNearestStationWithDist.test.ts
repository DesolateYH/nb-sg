import { describe, it, expect } from 'vitest'
import { nearestStationWithDist } from '../shared/travel'
import { WAYSTATIONS } from '../shared/waystation'

describe('最近驿站+距离 nearestStationWithDist', () => {
  it('站在驿站上返回那座，距离 0', () => {
    const w = WAYSTATIONS[2]
    const r = nearestStationWithDist(w.x, w.y)
    expect(r).not.toBe(null)
    expect(r!.id).toBe(w.id)
    expect(r!.distance).toBe(0)
  })

  it('离哪座近就返回哪座，距离 = 直线距离', () => {
    const w = WAYSTATIONS[0]
    const r = nearestStationWithDist(w.x + 50, w.y)!
    expect(r.id).toBe(w.id)
    expect(r.distance).toBeCloseTo(50, 6)
  })

  it('荒郊野外也返回最近的一座（与 nearWaystation 不同，不受 90 范围限制）', () => {
    const r = nearestStationWithDist(0, 0)
    expect(r).not.toBe(null)
    const want = Math.min(...WAYSTATIONS.map((w) => Math.hypot(w.x, w.y)))
    expect(r!.distance).toBeCloseTo(want, 6)
  })

  it('非有限坐标返回 null，不产 NaN', () => {
    expect(nearestStationWithDist(NaN, 0)).toBe(null)
    expect(nearestStationWithDist(0, Infinity)).toBe(null)
    expect(nearestStationWithDist(null as unknown as number, 0)).toBe(null)
  })

  it('确定性 + 距离恒非负有限', () => {
    const a = nearestStationWithDist(3000, 4000)
    const b = nearestStationWithDist(3000, 4000)
    expect(a).toEqual(b)
    expect(a!.distance).toBeGreaterThanOrEqual(0)
    expect(Number.isFinite(a!.distance)).toBe(true)
  })
})
