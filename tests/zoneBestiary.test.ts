import { describe, it, expect } from 'vitest'
import type { Terrain } from '../shared/map'
import { GATHER_NODES } from '../shared/gather'
import { MOB_SPAWNS } from '../shared/mobs'
import { MOBS } from '../shared/mobs'
import { ITEMS } from '../shared/items'
import { zoneBestiary } from '../shared/zoneBestiary'

const ORDER: Terrain[] = ['bamboo', 'creek', 'ruins', 'scree']

describe('分区生态', () => {
  it('每带给出常驻怪与采集物的名字，从既有数据表现算', () => {
    for (const t of ORDER) {
      const b = zoneBestiary(t)
      expect(b.mob.length, t).toBeGreaterThan(0)
      expect(b.item.length, t).toBeGreaterThan(0)
    }
  })

  it('名字都来自 MOBS/ITEMS，不另抄一份', () => {
    for (const t of ORDER) {
      const b = zoneBestiary(t)
      expect(Object.values(MOBS).some((m) => m.name === b.mob)).toBe(true)
      expect(Object.values(ITEMS).some((i) => i.name === b.item)).toBe(true)
    }
  })

  it('四带生态各不相同', () => {
    const rows = ORDER.map((t) => `${zoneBestiary(t).mob}|${zoneBestiary(t).item}`)
    expect(new Set(rows).size).toBe(4)
  })

  it('未知地带返回空串对，不抛', () => {
    for (const bad of ['nope', '', 'toString', 42, null] as any[]) {
      expect(zoneBestiary(bad)).toEqual({ mob: '', item: '' })
    }
  })
})
