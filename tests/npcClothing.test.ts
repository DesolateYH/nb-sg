import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { SEASONS } from '../shared/behavior/seasonMigration'
import {
  CLOTHINGS, clothingOf, clothingLine, clothingColor, isSeasonal, clothingSeasons,
} from '../shared/npc/npcClothing'

describe('NPC 衣着', () => {
  it('每人每季都有衣着', () => {
    for (const p of NPC_PROFILES) {
      for (const s of SEASONS) expect(clothingOf(p.id, s.id).length).toBeGreaterThan(0)
    }
  })

  it('clothingOf 双向守门', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(clothingOf(bad, 'spring')).toBe('')
      expect(clothingLine(bad, 'spring')).toBe('')
      expect(clothingColor(bad, 'spring')).toBe(0)
      expect(isSeasonal(bad, 'spring')).toBe(false)
      expect(clothingSeasons(bad)).toEqual([])
    }
    expect(clothingOf('huolang', 'nope')).toBe('')
  })

  it('clothingSeasons 列四季', () => {
    for (const p of NPC_PROFILES) {
      expect(clothingSeasons(p.id)).toEqual(SEASONS.map((s) => s.id))
    }
  })

  it('clothingColor 是整数色号', () => {
    for (const p of NPC_PROFILES) {
      for (const s of SEASONS) {
        expect(Number.isInteger(clothingColor(p.id, s.id))).toBe(true)
      }
    }
  })

  it('isSeasonal / clothingLine 守门', () => {
    expect(isSeasonal('huolang', 'spring')).toBe(true)
    expect(isSeasonal('huolang', 'nope')).toBe(false)
    expect(clothingLine('huolang', 'spring')).toContain(clothingOf('huolang', 'spring'))
  })
})
