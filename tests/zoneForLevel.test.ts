import { describe, it, expect } from 'vitest'
import type { Terrain } from '../shared/map'
import { zoneLevelBand } from '../shared/zoneEcology'
import { zoneForLevel } from '../shared/zoneForLevel'

const ORDER: Terrain[] = ['bamboo', 'creek', 'ruins', 'scree']

describe('按等级推荐地带', () => {
  it('每级都推荐一条合法地带', () => {
    for (let lv = 1; lv <= 25; lv++) {
      expect(ORDER).toContain(zoneForLevel(lv))
    }
  })

  it('等级越高推荐越往外 —— 推荐带的推荐等级不高于玩家等级加一档', () => {
    let last = -1
    for (let lv = 1; lv <= 25; lv++) {
      const idx = ORDER.indexOf(zoneForLevel(lv))
      expect(idx).toBeGreaterThanOrEqual(last)
      last = idx
    }
  })

  it('落在某带区间内的等级，推荐的就是那带', () => {
    // 四带推荐带最高到 scree 的 9（怪 5 级 + 跨度 4），再高的等级超出所有带
    for (const t of ORDER) {
      const band = zoneLevelBand(t)
      for (let lv = band.min; lv <= band.max; lv++) {
        // 带区间互相重叠，取的是第一个能容纳它的带
        const got = zoneForLevel(lv)
        expect(ORDER.indexOf(got)).toBeLessThanOrEqual(ORDER.indexOf(t))
      }
    }
  })

  it('超出所有推荐带的高等级推荐最外带', () => {
    expect(zoneForLevel(10)).toBe('scree')
    expect(zoneForLevel(25)).toBe('scree')
  })

  it('非法等级退化到内带，不抛', () => {
    for (const bad of [NaN, Infinity, -Infinity, 0, -5, 1.5, null, undefined, '5'] as any[]) {
      expect(zoneForLevel(bad)).toBe('bamboo')
    }
  })
})
