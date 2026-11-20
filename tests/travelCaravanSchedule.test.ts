import { describe, it, expect } from 'vitest'
import { caravanSchedule, travelEdges } from '../shared/travel'

describe('商队班次时刻 caravanSchedule', () => {
  it('每条路网边一个班次，字段齐全', () => {
    const s = caravanSchedule()
    expect(s).toHaveLength(travelEdges().length)
    for (const leg of s) {
      expect(typeof leg.id).toBe('string')
      expect(Number.isFinite(leg.period)).toBe(true)
      expect(leg.period).toBeGreaterThan(0)
      expect(Number.isFinite(leg.depart)).toBe(true)
    }
  })

  it('周期取 demo 自创的 2 秒（与 caravanFleet 一致）', () => {
    for (const leg of caravanSchedule()) expect(leg.period).toBe(2)
  })

  it('出发时刻按边序号错开，不全相同', () => {
    const legs = caravanSchedule()
    const departs = legs.map((l) => l.depart)
    expect(new Set(departs).size).toBeGreaterThan(1)
  })

  it('确定性', () => {
    expect(caravanSchedule()).toEqual(caravanSchedule())
  })
})
