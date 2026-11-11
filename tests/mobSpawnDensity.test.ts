import { describe, it, expect } from 'vitest'
import { MAP_H, MAP_W, PATROL_RADIUS } from '../shared/constants'
import { MOB_SPAWNS } from '../shared/mobs'

describe('mobSpawnDensity', () => {
  it('刷怪点数量不少于 30', () => {
    expect(MOB_SPAWNS.length).toBeGreaterThanOrEqual(30)
  })
  it('每个刷怪点及其巡逻圆都在图内', () => {
    for (const s of MOB_SPAWNS) {
      expect(s.x).toBeGreaterThanOrEqual(PATROL_RADIUS)
      expect(s.x).toBeLessThanOrEqual(MAP_W - PATROL_RADIUS)
      expect(s.y).toBeGreaterThanOrEqual(PATROL_RADIUS)
      expect(s.y).toBeLessThanOrEqual(MAP_H - PATROL_RADIUS)
    }
  })
})
