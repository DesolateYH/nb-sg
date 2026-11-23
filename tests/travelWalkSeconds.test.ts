import { describe, it, expect } from 'vitest'
import { walkSeconds } from '../shared/travel'

describe('徒步耗时估算 walkSeconds', () => {
  it('时间 = 距离 / 速度，剑侍 220px/s 横穿 9600 约 44 秒', () => {
    expect(walkSeconds(9600, 220)).toBeCloseTo(9600 / 220, 6)
  })

  it('骑乘移速更快则耗时更短', () => {
    const walk = walkSeconds(9600, 220)
    const ride = walkSeconds(9600, 220 * 1.35)
    expect(ride).toBeLessThan(walk)
  })

  it('距离 0 或负数返回 0', () => {
    expect(walkSeconds(0, 220)).toBe(0)
    expect(walkSeconds(-100, 220)).toBe(0)
  })

  it('非法速度（0/负/非有限）返回 0，不产 Infinity 或 NaN', () => {
    expect(walkSeconds(100, 0)).toBe(0)
    expect(walkSeconds(100, -5)).toBe(0)
    expect(walkSeconds(100, NaN)).toBe(0)
    expect(walkSeconds(Infinity, 220)).toBe(0)
  })

  it('结果恒为有限非负数', () => {
    for (const [d, s] of [[100, 200], [9600, 180], [500, 1e6]] as [number, number][]) {
      const r = walkSeconds(d, s)
      expect(Number.isFinite(r)).toBe(true)
      expect(r).toBeGreaterThanOrEqual(0)
    }
  })
})
