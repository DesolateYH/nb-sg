import { describe, it, expect } from 'vitest'
import { WAYSTATIONS } from '../shared/waystation'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  PREFERRED, preferenceOf, scoreOf, topPlaces, preferenceLine, placeIds,
} from '../shared/behavior/locationPreference'

describe('NPC 地点偏好', () => {
  it('每人都有偏好表，地点 id 来自驿站表', () => {
    const ids = WAYSTATIONS.map((w) => w.id)
    for (const p of NPC_PROFILES) {
      expect(PREFERRED[p.id]).toBeDefined()
      for (const place of placeIds(p.id)) expect(ids).toContain(place)
    }
  })

  it('preferenceOf 返回副本，未知 NPC 空对象', () => {
    const p = preferenceOf('huolang')
    expect(Object.keys(p).length).toBeGreaterThan(0)
    p[Object.keys(p)[0]] = -999
    expect(preferenceOf('huolang')[Object.keys(preferenceOf('huolang'))[0]]).not.toBe(-999)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(preferenceOf(bad)).toEqual({})
      expect(scoreOf(bad, WAYSTATIONS[0].id)).toBe(0)
      expect(topPlaces(bad, 2)).toEqual([])
      expect(preferenceLine(bad)).toBe('')
    }
  })

  it('scoreOf 取偏好分，未知地点给 0', () => {
    for (const p of NPC_PROFILES) {
      const top = placeIds(p.id)[0]
      expect(scoreOf(p.id, top)).toBeGreaterThan(0)
    }
    expect(scoreOf('huolang', 'nope')).toBe(0)
    expect(scoreOf('huolang', 'toString')).toBe(0)
  })

  it('topPlaces 按分降序取前 n，n 坏值退到 1', () => {
    const top = topPlaces('huolang', 2)
    expect(top.length).toBe(2)
    expect(top[0].score).toBeGreaterThanOrEqual(top[1].score)
    for (const bad of [NaN, -1, 1.5, Infinity, 'x'] as any[]) {
      expect(topPlaces('huolang', bad).length).toBe(1)
    }
  })

  it('preferenceLine 列最高偏好地点', () => {
    const line = preferenceLine('huolang')
    expect(line.length).toBeGreaterThan(0)
    expect(line).toContain(topPlaces('huolang', 1)[0].id)
  })
})
