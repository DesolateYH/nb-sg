import { describe, it, expect } from 'vitest'
import { NPCS } from '../shared/npc'
import {
  PORTRAITS, portraitOf, portraitLine, portraitSeed, isPortrait, portraitCount,
} from '../shared/npc/npcPortrait'

describe('NPC 画像描述', () => {
  it('每名 NPC 都有画像，词条非空', () => {
    for (const n of NPCS) {
      const p = portraitOf(n.id)!
      expect(p.face.length).toBeGreaterThan(0)
      expect(p.build.length).toBeGreaterThan(0)
      expect(p.mien.length).toBeGreaterThan(0)
    }
  })

  it('portraitOf 稳定，未知给 null', () => {
    expect(portraitOf('huolang')).toEqual(portraitOf('huolang'))
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(portraitOf(bad)).toBeNull()
      expect(portraitLine(bad)).toBe('')
      expect(portraitSeed(bad)).toBe(0)
      expect(isPortrait(bad, 'x')).toBe(false)
      expect(portraitCount(bad)).toBe(0)
    }
  })

  it('portraitSeed 是稳定非负整数', () => {
    for (const n of NPCS) {
      const s = portraitSeed(n.id)
      expect(Number.isInteger(s)).toBe(true)
      expect(s).toBeGreaterThanOrEqual(0)
      expect(s).toBe(portraitSeed(n.id))
    }
  })

  it('isPortrait 只认画像中的文字', () => {
    for (const n of NPCS) expect(isPortrait(n.id, portraitOf(n.id)!.face)).toBe(true)
    expect(isPortrait('huolang', 'nope')).toBe(false)
    expect(isPortrait('huolang', 42)).toBe(false)
  })

  it('PORTRAITS 覆盖全部 NPC，portraitCount 为 1', () => {
    for (const n of NPCS) {
      expect(Object.prototype.hasOwnProperty.call(PORTRAITS, n.id)).toBe(true)
      expect(portraitCount(n.id)).toBe(1)
      expect(portraitLine(n.id).length).toBeGreaterThan(0)
    }
  })
})
