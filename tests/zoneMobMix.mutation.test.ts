import { describe, expect, it } from 'vitest'
import { ringAt, type Terrain } from '../shared/map'
import { MOB_SPAWNS } from '../shared/mobs'
import type { MobType } from '../shared/types'
import { zoneMobMix } from '../shared/zoneMobMix'

const ZONES: Terrain[] = ['bamboo', 'creek', 'ruins', 'scree']

describe('地带怪种组合变异硬化（zoneMobMix）', () => {
  it('组合只来自本带的非精英刷新点，去重且保持首次出现的顺序', () => {
    for (const t of ZONES) {
      const want = [...new Set(
        MOB_SPAWNS.filter((s) => !s.elite && ringAt(s.x, s.y) === t).map((s) => s.type),
      )] as MobType[]
      expect(zoneMobMix(t), t).toEqual(want)
    }
  })

  it('精英刷新点的怪种不进常驻组合', () => {
    const elites = MOB_SPAWNS.filter((s) => s.elite)
    expect(elites.length).toBeGreaterThan(0)
    for (const t of ZONES) {
      const mix = zoneMobMix(t)
      for (const e of elites.filter((s) => ringAt(s.x, s.y) === t)) {
        const sameTypeNonElite = MOB_SPAWNS.some(
          (s) => !s.elite && ringAt(s.x, s.y) === t && s.type === e.type,
        )
        if (!sameTypeNonElite) expect(mix, `${t} × ${e.type}`).not.toContain(e.type)
      }
    }
  })

  it('返回的数组没有重复怪种', () => {
    for (const t of ZONES) {
      const mix = zoneMobMix(t)
      expect(new Set(mix).size).toBe(mix.length)
    }
  })

  it('非字符串地带返回空数组', () => {
    expect(zoneMobMix(null as unknown as Terrain)).toEqual([])
    expect(zoneMobMix(42 as unknown as Terrain)).toEqual([])
  })
})
