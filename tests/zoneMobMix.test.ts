import { describe, it, expect } from 'vitest'
import type { Terrain } from '../shared/map'
import { ringAt } from '../shared/map'
import { MOB_SPAWNS } from '../shared/mobs'
import { zoneMobMix } from '../shared/zoneMobMix'

const ORDER: Terrain[] = ['bamboo', 'creek', 'ruins', 'scree']

describe('分区怪种', () => {
  it('每带至少有一种常驻怪，从 MOB_SPAWNS 按 ringAt 现算', () => {
    for (const t of ORDER) {
      const mix = zoneMobMix(t)
      expect(mix.length, t).toBeGreaterThan(0)
      for (const type of mix) {
        expect(MOB_SPAWNS.some((s) => !s.elite && s.type === type && ringAt(s.x, s.y) === t)).toBe(true)
      }
    }
  })

  it('四带怪种组合非空且从内到外不同', () => {
    const rows = ORDER.map((t) => zoneMobMix(t).join(','))
    for (const r of rows) expect(r.length).toBeGreaterThan(0)
    expect(new Set(rows).size).toBe(4)
  })

  it('未知地带返回空数组，不抛', () => {
    for (const bad of ['nope', '', 'toString', 42, null] as any[]) {
      expect(zoneMobMix(bad)).toEqual([])
    }
  })
})
