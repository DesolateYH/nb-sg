import { describe, expect, it } from 'vitest'
import { poiLandmarkHint } from '../shared/world/poiLandmarkHint'
import { LANDMARKS, landmarkBearing, landmarkPos } from '../shared/world/landmarks'
import { WAYSTATIONS } from '../shared/waystation'

const DIRS = ['北', '东北', '东', '东南', '南', '西南', '西', '西北', '此处']

describe('poiLandmarkHint', () => {
  it('未知 / 非字符串驿站 id 返回 null（含原型链键）', () => {
    expect(poiLandmarkHint(undefined)).toBeNull()
    expect(poiLandmarkHint(1)).toBeNull()
    expect(poiLandmarkHint('nope')).toBeNull()
    expect(poiLandmarkHint('toString')).toBeNull()
    expect(poiLandmarkHint('__proto__')).toBeNull()
  })

  it('每座驿站都指向离它直线最近的地标', () => {
    for (const w of WAYSTATIONS) {
      let best = LANDMARKS[0]
      let bestD = Infinity
      for (const l of LANDMARKS) {
        const p = landmarkPos(l)
        const d = Math.hypot(p.x - w.x, p.y - w.y)
        if (d < bestD) { bestD = d; best = l }
      }
      const hint = poiLandmarkHint(w.id)!
      expect(hint.waystationId).toBe(w.id)
      expect(hint.landmarkId).toBe(best.id)
      expect(hint.landmarkName).toBe(best.name)
      expect(hint.dist).toBe(Math.round(bestD))
    }
  })

  it('方位与 landmarkBearing 一致，只会是八方或「此处」', () => {
    for (const w of WAYSTATIONS) {
      const hint = poiLandmarkHint(w.id)!
      expect(hint.bearing).toBe(landmarkBearing(hint.landmarkId, w.x, w.y))
      expect(DIRS).toContain(hint.bearing)
    }
  })

  it('一行提示含地标名，且不含 NaN / undefined', () => {
    for (const w of WAYSTATIONS) {
      const hint = poiLandmarkHint(w.id)!
      expect(hint.line).toContain(hint.landmarkName)
      expect(hint.line).not.toMatch(/NaN|undefined/)
    }
  })
})
