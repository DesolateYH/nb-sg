import { describe, expect, it } from 'vitest'
import { landmarkTravelTip } from '../shared/world/landmarkTravelTip'
import { LANDMARKS, landmarkPos } from '../shared/world/landmarks'
import { regionLevelRange } from '../shared/world/regions'
import { WAYSTATIONS } from '../shared/waystation'
import { GATHER_NODES } from '../shared/gather'
import { ITEMS } from '../shared/items'

describe('landmarkTravelTip', () => {
  it('非法 id 返回 null（含原型链键）', () => {
    expect(landmarkTravelTip(undefined)).toBeNull()
    expect(landmarkTravelTip(42)).toBeNull()
    expect(landmarkTravelTip('nope')).toBeNull()
    expect(landmarkTravelTip('toString')).toBeNull()
    expect(landmarkTravelTip('__proto__')).toBeNull()
  })

  it('每座地标都给出三行有效提示，不含 NaN / undefined', () => {
    for (const l of LANDMARKS) {
      const tip = landmarkTravelTip(l.id)
      expect(tip).not.toBeNull()
      expect(tip!.landmarkId).toBe(l.id)
      expect(tip!.lines).toHaveLength(3)
      for (const line of tip!.lines) {
        expect(line).not.toMatch(/NaN|undefined/)
      }
    }
  })

  it('驿站取离地标直线距离最近的那一座', () => {
    for (const l of LANDMARKS) {
      const p = landmarkPos(l)
      let best = WAYSTATIONS[0]
      let bestD = Infinity
      for (const w of WAYSTATIONS) {
        const d = Math.hypot(w.x - p.x, w.y - p.y)
        if (d < bestD) { bestD = d; best = w }
      }
      const tip = landmarkTravelTip(l.id)!
      expect(tip.waystation.id).toBe(best.id)
      expect(tip.waystation.name).toBe(best.name)
      expect(tip.waystation.dist).toBe(Math.round(bestD))
    }
  })

  it('采集点取最近的一个，物品名取自 ITEMS', () => {
    for (const l of LANDMARKS) {
      const p = landmarkPos(l)
      let best = GATHER_NODES[0]
      let bestD = Infinity
      for (const n of GATHER_NODES) {
        const d = Math.hypot(n.x - p.x, n.y - p.y)
        if (d < bestD) { bestD = d; best = n }
      }
      const tip = landmarkTravelTip(l.id)!
      expect(tip.gather.id).toBe(best.id)
      expect(tip.gather.itemName).toBe(ITEMS[best.item].name)
      expect(tip.gather.dist).toBe(Math.round(bestD))
    }
  })

  it('推荐等级与所在带的 regionLevelRange 一致', () => {
    for (const l of LANDMARKS) {
      const tip = landmarkTravelTip(l.id)!
      expect(tip.levelText).toBe(regionLevelRange(l.band)!.text)
      expect(tip.lines[0]).toContain(regionLevelRange(l.band)!.text)
    }
  })
})
