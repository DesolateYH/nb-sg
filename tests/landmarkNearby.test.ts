import { describe, expect, it } from 'vitest'
import { landmarkNearby } from '../shared/world/landmarkNearby'
import { POI_RADIUS } from '../shared/world/poiComposition'
import { LANDMARKS, landmarkPos } from '../shared/world/landmarks'
import { MOB_SPAWNS } from '../shared/mobs'
import { GATHER_NODES } from '../shared/gather'

describe('landmarkNearby', () => {
  it('未知 / 非字符串 id 返回 null（含原型链键）', () => {
    for (const bad of [undefined, null, 1, 'nope', 'constructor', '__proto__']) {
      expect(landmarkNearby(bad)).toBeNull()
    }
  })

  it('每座地标：怪的只数、精英数与采集处数都与暴力统计一致（半径 POI_RADIUS）', () => {
    for (const l of LANDMARKS) {
      const p = landmarkPos(l)
      const got = landmarkNearby(l.id)!
      expect(got.landmarkId).toBe(l.id)
      const totalMobs = MOB_SPAWNS.filter((s) => Math.hypot(s.x - p.x, s.y - p.y) <= POI_RADIUS).length
      const totalElite = MOB_SPAWNS.filter(
        (s) => s.elite && Math.hypot(s.x - p.x, s.y - p.y) <= POI_RADIUS,
      ).length
      expect(got.mobs.reduce((a, m) => a + m.count, 0)).toBe(totalMobs)
      expect(got.mobs.reduce((a, m) => a + m.elites, 0)).toBe(totalElite)
      const totalGather = GATHER_NODES.filter((n) => Math.hypot(n.x - p.x, n.y - p.y) <= POI_RADIUS).length
      expect(got.gather.reduce((a, g) => a + g.count, 0)).toBe(totalGather)
    }
  })

  it('怪物按只数降序，采集按处数降序；每组计数都 ≥1', () => {
    for (const l of LANDMARKS) {
      const got = landmarkNearby(l.id)!
      for (let i = 1; i < got.mobs.length; i++) {
        expect(got.mobs[i - 1].count).toBeGreaterThanOrEqual(got.mobs[i].count)
      }
      for (let i = 1; i < got.gather.length; i++) {
        expect(got.gather[i - 1].count).toBeGreaterThanOrEqual(got.gather[i].count)
      }
      expect(got.mobs.every((m) => m.count >= 1)).toBe(true)
      expect(got.gather.every((g) => g.count >= 1)).toBe(true)
    }
  })

  it('summary 与数据一致：有怪写只数，没怪写「周边没有怪」；无采集写「周边没有采集点」', () => {
    for (const l of LANDMARKS) {
      const got = landmarkNearby(l.id)!
      const total = got.mobs.reduce((a, m) => a + m.count, 0)
      if (total > 0) expect(got.summary).toContain(`周边 ${total} 只怪`)
      else expect(got.summary).toContain('周边没有怪')
      if (got.gather.length === 0) expect(got.summary).toContain('周边没有采集点')
      expect(got.summary).not.toMatch(/NaN|undefined/)
    }
  })
})
