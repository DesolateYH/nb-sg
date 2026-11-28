import { describe, it, expect } from 'vitest'
import { WAYSTATIONS } from '../shared/waystation'
import {
  ROUTES, routeOf, routeRisk, routeReward, routeLine, routeIds,
} from '../shared/jianghu/smuggleRoute'

describe('走私路', () => {
  it('走私路端点都是真实驿站 id', () => {
    const ids = WAYSTATIONS.map((w) => w.id)
    expect(ROUTES.length).toBeGreaterThan(0)
    for (const r of ROUTES) {
      expect(ids).toContain(r.from)
      expect(ids).toContain(r.to)
      expect(r.from).not.toBe(r.to)
      expect(r.risk).toBeGreaterThan(0)
    }
  })

  it('routeOf 按 id 取副本，未知给 null', () => {
    const r = ROUTES[0]
    const got = routeOf(r.id)!
    expect(got).toEqual(r)
    got.risk = -999
    expect(routeOf(r.id)!.risk).not.toBe(-999)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(routeOf(bad)).toBeNull()
      expect(routeRisk(bad)).toBe(0)
      expect(routeReward(bad, 1)).toBe(0)
      expect(routeLine(bad)).toBe('')
    }
  })

  it('routeIds 列全部路线 id', () => {
    expect(routeIds()).toContain(ROUTES[0].id)
    expect(routeIds().length).toBe(ROUTES.length)
  })

  it('routeReward 按趟数结算，坏趟数给 0', () => {
    const r = ROUTES[0]
    expect(routeReward(r.id, 2)).toBe(r.pay * 2)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(routeReward(r.id, bad)).toBe(0)
    }
  })

  it('routeRisk 与条目一致，routeLine 含端点', () => {
    const r = ROUTES[0]
    expect(routeRisk(r.id)).toBe(r.risk)
    expect(routeLine(r.id)).toContain(r.from)
    expect(routeLine(r.id)).toContain(r.to)
  })
})
