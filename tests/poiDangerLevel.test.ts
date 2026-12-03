import { describe, expect, it } from 'vitest'
import { poiDangerLevel } from '../shared/world/poiDangerLevel'
import { POI_RADIUS } from '../shared/world/poiComposition'
import { MOB_SPAWNS, MOBS } from '../shared/mobs'
import { WAYSTATIONS } from '../shared/waystation'

describe('poiDangerLevel', () => {
  it('未知 / 非字符串 id 返回 null（含原型链键）', () => {
    for (const bad of [undefined, null, 2, 'nope', 'constructor', '__proto__']) {
      expect(poiDangerLevel(bad)).toBeNull()
    }
  })

  it('每座驿站的最低 / 最高等级与暴力统计一致', () => {
    for (const w of WAYSTATIONS) {
      const levels = MOB_SPAWNS
        .filter((s) => Math.hypot(s.x - w.x, s.y - w.y) <= POI_RADIUS)
        .map((s) => MOBS[s.type].level)
      const got = poiDangerLevel(w.id)!
      expect(got.stationId).toBe(w.id)
      if (levels.length === 0) {
        expect(got.min).toBeNull()
        expect(got.max).toBeNull()
      } else {
        expect(got.min).toBe(Math.min(...levels))
        expect(got.max).toBe(Math.max(...levels))
        expect(got.min!).toBeLessThanOrEqual(got.max!)
      }
    }
  })

  it('有怪时 text 为「周边怪等级 min–max」，无怪时为「周边没有怪」', () => {
    for (const w of WAYSTATIONS) {
      const got = poiDangerLevel(w.id)!
      if (got.min === null) expect(got.text).toBe('周边没有怪')
      else expect(got.text).toBe(`周边怪等级 ${got.min}–${got.max}`)
      expect(got.text).not.toMatch(/NaN|undefined/)
    }
  })
})
