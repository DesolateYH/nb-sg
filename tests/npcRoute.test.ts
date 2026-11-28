import { describe, it, expect } from 'vitest'
import { WAYSTATIONS } from '../shared/waystation'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  ROUTES, routeStep, routeProgress, routeLine, routeStops, routeOf,
} from '../shared/worldnpc/npcRoute'

describe('NPC 巡逻路线', () => {
  it('路线由真实驿站 id 组成，每人一条', () => {
    const ids = WAYSTATIONS.map((w) => w.id)
    for (const p of NPC_PROFILES) {
      const stops = routeStops(p.id)
      expect(stops.length).toBeGreaterThan(1)
      for (const s of stops) expect(ids).toContain(s)
    }
  })

  it('routeOf 返回副本，未知给 null', () => {
    for (const p of NPC_PROFILES) {
      const r = routeOf(p.id)!
      expect(r).toEqual(ROUTES[p.id])
      r.push('污染')
      expect(routeOf(p.id)).not.toContain('污染')
    }
    expect(routeOf('nope')).toBeNull()
    expect(routeOf('toString')).toBeNull()
  })

  it('routeStep 按 tick 走到某一站，坏 tick 退首站', () => {
    for (const p of NPC_PROFILES) {
      expect(routeStep(p.id, 0)).toBe(routeStops(p.id)[0])
      for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
        expect(routeStep(p.id, bad)).toBe(routeStops(p.id)[0])
      }
    }
    expect(routeStep('nope', 0)).toBe('')
  })

  it('routeProgress 是 0..1 的路线进度', () => {
    for (const p of NPC_PROFILES) {
      expect(routeProgress(p.id, 0)).toBe(0)
      expect(routeProgress(p.id, NaN)).toBe(0)
      expect(routeProgress(p.id, 100000)).toBeLessThanOrEqual(1)
    }
    expect(routeProgress('nope', 0)).toBe(0)
  })

  it('routeLine 含当前站', () => {
    expect(routeLine('huolang', 0)).toContain(routeStep('huolang', 0))
    expect(routeLine('nope', 0)).toBe('')
  })
})
