import { describe, expect, it } from 'vitest'
import { regionStationRoute } from '../shared/world/regionStationRoute'
import { REGIONS, regionAt } from '../shared/world/regions'
import { WAYSTATIONS } from '../shared/waystation'

function bandStations(id: string) {
  return WAYSTATIONS.filter((w) => regionAt(w.x, w.y)?.id === id)
}

describe('regionStationRoute', () => {
  it('未知 / 非字符串分区返回 null（含原型链键）', () => {
    expect(regionStationRoute(undefined)).toBeNull()
    expect(regionStationRoute(5)).toBeNull()
    expect(regionStationRoute('nope')).toBeNull()
    expect(regionStationRoute('constructor')).toBeNull()
    expect(regionStationRoute('__proto__')).toBeNull()
  })

  it('无驿站的带给出空路线（乱石岗）', () => {
    const route = regionStationRoute('scree')!
    expect(route).toEqual({ regionId: 'scree', order: [], legs: [], total: 0 })
  })

  it('路线恰好经过本带每座驿站一次', () => {
    for (const r of REGIONS) {
      const route = regionStationRoute(r.id)!
      const want = bandStations(r.id).map((w) => w.id).sort()
      expect([...route.order].sort()).toEqual(want)
      expect(new Set(route.order).size).toBe(route.order.length)
    }
  })

  it('起点是离本带驿站质心最近的那一座', () => {
    for (const r of REGIONS) {
      const stations = bandStations(r.id)
      if (stations.length === 0) continue
      const cx = stations.reduce((a, w) => a + w.x, 0) / stations.length
      const cy = stations.reduce((a, w) => a + w.y, 0) / stations.length
      let best = stations[0]
      let bestD = Infinity
      for (const w of stations) {
        const d = Math.hypot(w.x - cx, w.y - cy)
        if (d < bestD) { bestD = d; best = w }
      }
      expect(regionStationRoute(r.id)!.order[0]).toBe(best.id)
    }
  })

  it('每一步都走向剩余驿站里最近的一座（贪心）', () => {
    for (const r of REGIONS) {
      const route = regionStationRoute(r.id)!
      const byId = new Map<string, (typeof WAYSTATIONS)[number]>(WAYSTATIONS.map((w) => [w.id, w]))
      for (let i = 1; i < route.order.length; i++) {
        const prev = byId.get(route.order[i - 1])!
        const chosen = byId.get(route.order[i])!
        const dChosen = Math.hypot(chosen.x - prev.x, chosen.y - prev.y)
        for (const id of route.order.slice(i + 1)) {
          const w = byId.get(id)!
          expect(dChosen).toBeLessThanOrEqual(Math.hypot(w.x - prev.x, w.y - prev.y))
        }
      }
    }
  })

  it('相邻段距离取整，总长等于各段之和', () => {
    for (const r of REGIONS) {
      const route = regionStationRoute(r.id)!
      const byId = new Map<string, (typeof WAYSTATIONS)[number]>(WAYSTATIONS.map((w) => [w.id, w]))
      expect(route.legs).toHaveLength(Math.max(0, route.order.length - 1))
      for (let i = 1; i < route.order.length; i++) {
        const a = byId.get(route.order[i - 1])!
        const b = byId.get(route.order[i])!
        expect(route.legs[i - 1]).toBe(Math.round(Math.hypot(b.x - a.x, b.y - a.y)))
      }
      expect(route.total).toBe(route.legs.reduce((s, x) => s + x, 0))
    }
  })
})
