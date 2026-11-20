import { describe, it, expect } from 'vitest'
import { caravanFleet, travelEdges } from '../shared/travel'
import { waystationOf } from '../shared/waystation'

describe('商队编队 caravanFleet', () => {
  it('每条路网边一队商队，数量 = 边数', () => {
    const fleet = caravanFleet(0)
    expect(fleet).toHaveLength(travelEdges().length)
  })

  it('每个成员带 edge / 位置 / 方向，位置有限且在地图内', () => {
    for (const c of caravanFleet(0)) {
      expect(c.edge).toBeTruthy()
      expect(Number.isFinite(c.x)).toBe(true)
      expect(Number.isFinite(c.y)).toBe(true)
      expect(c.x).toBeGreaterThanOrEqual(0)
      expect(c.x).toBeLessThanOrEqual(9600)
      expect(c.y).toBeGreaterThanOrEqual(0)
      expect(c.y).toBeLessThanOrEqual(9600)
      expect(c.dir).toBeLessThanOrEqual(1)
      expect(c.dir).toBeGreaterThanOrEqual(-1)
    }
  })

  it('t 变化时商队沿边移动（位置改变，仍在同一条边上）', () => {
    const f0 = caravanFleet(0)
    const f1 = caravanFleet(0.37)
    let moved = 0
    for (let i = 0; i < f0.length; i++) {
      expect(f0[i].edge.a).toBe(f1[i].edge.a)
      expect(f0[i].edge.b).toBe(f1[i].edge.b)
      if (f0[i].x !== f1[i].x || f0[i].y !== f1[i].y) moved++
    }
    expect(moved).toBeGreaterThan(0)
  })

  it('t 每 2 往返一次：t 与 t+2 位置相同（来回走同一个来回）', () => {
    const a = caravanFleet(0.2)
    const b = caravanFleet(2.2)
    for (let i = 0; i < a.length; i++) {
      expect(a[i].x).toBeCloseTo(b[i].x, 6)
      expect(a[i].y).toBeCloseTo(b[i].y, 6)
    }
  })

  it('确定性 + 非有限 t 按 0 处理', () => {
    expect(caravanFleet(0.5)).toEqual(caravanFleet(0.5))
    expect(caravanFleet(NaN)).toEqual(caravanFleet(0))
  })
})
