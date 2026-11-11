import { describe, it, expect } from 'vitest'
import { MAP_H, MAP_W, RING_OUTER, RING_INNER, RING_MID } from '../shared/constants'
import { ringBoundary } from '../shared/map'
import { MOB_SPAWNS } from '../shared/mobs'
import { GATHER_NODES } from '../shared/gather'
import { WAYSTATIONS } from '../shared/waystation'

describe('final map sanity (9600)', () => {
  it('map dims are 9600x9600', () => {
    expect(MAP_W).toBe(9600)
    expect(MAP_H).toBe(9600)
  })
  it('spawn count is 39', () => {
    expect(MOB_SPAWNS.length).toBe(39)
  })
  it('gather count is 44', () => {
    expect(GATHER_NODES.length).toBe(44)
  })
  it('waystation count is 9', () => {
    expect(WAYSTATIONS.length).toBe(9)
  })
  it('ring boundaries fit within map', () => {
    const pts = ringBoundary(RING_OUTER, 16)
    for (const p of pts) {
      expect(p.x).toBeGreaterThanOrEqual(0)
      expect(p.x).toBeLessThanOrEqual(MAP_W)
      expect(p.y).toBeGreaterThanOrEqual(0)
      expect(p.y).toBeLessThanOrEqual(MAP_H)
    }
    expect(RING_OUTER).toBeLessThan(MAP_W / 2)
  })
  it('spawn patrol circles fit in map', () => {
    for (const s of MOB_SPAWNS) {
      expect(s.x).toBeGreaterThanOrEqual(0)
      expect(s.x).toBeLessThanOrEqual(MAP_W)
      expect(s.y).toBeGreaterThanOrEqual(0)
      expect(s.y).toBeLessThanOrEqual(MAP_H)
    }
  })
})
