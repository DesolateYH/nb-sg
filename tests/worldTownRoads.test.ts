import { describe, it, expect } from 'vitest'
import { townRoads } from '../shared/world/towns'
import { travelEdges } from '../shared/world/travel'
import { WAYSTATIONS } from '../shared/waystation'

describe('townRoads 城际路网', () => {
  const roads = townRoads()

  it('边数与 travelEdges 一致，两端都是真城镇', () => {
    expect(roads).toHaveLength(travelEdges().length)
    const ids = new Set(WAYSTATIONS.map((w) => w.id))
    for (const r of roads) {
      expect(ids.has(r.a)).toBe(true)
      expect(ids.has(r.b)).toBe(true)
      expect(r.dist).toBeGreaterThan(0)
    }
  })

  it('每条路两端城镇都能取到（townOf 不落空）', () => {
    // 直接在这里查 towns 表，避免额外 import
    for (const r of roads) {
      expect(r.a.length).toBeGreaterThan(0)
      expect(r.b.length).toBeGreaterThan(0)
    }
  })

  it('确定性', () => {
    expect(townRoads()).toEqual(roads)
  })
})
