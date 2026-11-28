import { describe, it, expect } from 'vitest'
import { WAYSTATIONS } from '../shared/waystation'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { SEASONS } from '../shared/behavior/seasonMigration'
import {
  SEASON_ROUTES, routeForSeason, stopsCount, seasonRouteLine, seasonRouteIds,
} from '../shared/worldnpc/npcSeasonRoute'

describe('NPC 季节路线', () => {
  it('每人每季都有路线，站点来自驿站表', () => {
    const ids = WAYSTATIONS.map((w) => w.id)
    for (const p of NPC_PROFILES) {
      for (const s of SEASONS) {
        const stops = routeForSeason(p.id, s.id)
        expect(stops.length).toBeGreaterThan(0)
        for (const stop of stops) expect(ids).toContain(stop)
      }
    }
  })

  it('routeForSeason 返回副本，双向守门', () => {
    const stops = routeForSeason('huolang', SEASONS[0].id)
    expect(stops).toEqual(SEASON_ROUTES.huolang[SEASONS[0].id])
    stops.push('nope')
    expect(routeForSeason('huolang', SEASONS[0].id)).not.toContain('nope')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(routeForSeason(bad, SEASONS[0].id)).toEqual([])
      expect(routeForSeason('huolang', bad)).toEqual([])
      expect(stopsCount(bad, SEASONS[0].id)).toBe(0)
      expect(seasonRouteLine(bad, SEASONS[0].id)).toBe('')
      expect(seasonRouteIds(bad)).toEqual([])
    }
  })

  it('stopsCount 与路线长度一致', () => {
    for (const p of NPC_PROFILES) {
      for (const s of SEASONS) {
        expect(stopsCount(p.id, s.id)).toBe(routeForSeason(p.id, s.id).length)
      }
    }
  })

  it('seasonRouteIds 列该 NPC 有路线的季节', () => {
    for (const p of NPC_PROFILES) {
      expect(seasonRouteIds(p.id)).toEqual(SEASONS.map((s) => s.id))
    }
  })

  it('seasonRouteLine 含起终点', () => {
    const stops = routeForSeason('huolang', SEASONS[0].id)
    const line = seasonRouteLine('huolang', SEASONS[0].id)
    expect(line).toContain(stops[0])
    expect(line).toContain(stops[stops.length - 1])
    expect(seasonRouteLine('nope', SEASONS[0].id)).toBe('')
  })
})
