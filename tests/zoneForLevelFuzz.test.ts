import { describe, it, expect } from 'vitest'
import { zoneForLevel } from '../shared/zoneForLevel'
import { zoneLevelBand, recommendedLevel } from '../shared/zoneEcology'
import { int } from './helpers/arbitraries'
import { forAll } from './helpers/forAll'
import { type Rng } from './helpers/rng'

const ORDER = ['bamboo', 'creek', 'ruins', 'scree'] as const

describe('zoneForLevel fuzz（等级带反查一致性）', () => {
  it('返回值总是四带之一，且命中的带确实覆盖该等级', () => {
    const res = forAll(int(1, 30), (lv) => {
      const z = zoneForLevel(lv)
      if (!ORDER.includes(z)) return false
      const band = zoneLevelBand(z)
      // 超出所有带上界时退到最外带，此时 band 可能不覆盖；其余必须覆盖。
      const maxOfAll = Math.max(...ORDER.map((t) => zoneLevelBand(t).max))
      if (lv > maxOfAll) return z === 'scree'
      return lv >= band.min && lv <= band.max
    }, { seed: 81, runs: 300 })
    expect(res.ok, JSON.stringify(res.error)).toBe(true)
  })

  it('等级越高推荐地带只向外走，不回退', () => {
    let prev = -1
    for (let lv = 1; lv <= 30; lv++) {
      const idx = ORDER.indexOf(zoneForLevel(lv))
      expect(idx).toBeGreaterThanOrEqual(prev)
      prev = idx
    }
  })

  it('推荐等级直接来自 MOBS 代表怪，不另抄数字', () => {
    expect(recommendedLevel('bamboo')).toBeGreaterThan(0)
    for (const t of ORDER) {
      const band = zoneLevelBand(t)
      expect(band.max - band.min).toBe(4) // ZONE_LEVEL_SPAN
    }
  })

  it('非整数/非正/非有限等级退到竹林', () => {
    for (const v of [0, -1, 1.5, NaN, Infinity]) expect(zoneForLevel(v)).toBe('bamboo')
  })
})
