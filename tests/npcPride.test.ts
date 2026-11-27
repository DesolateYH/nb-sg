import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { PRIDES, prideOf, prideLine, prideLevel, isProud, prideIds } from '../shared/social/npcPride'

describe('NPC 自豪感', () => {
  it('每人都有自豪条目', () => {
    for (const p of NPC_PROFILES) {
      const v = prideOf(p.id)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThan(0)
    }
  })

  it('prideOf 返回副本，未知给 null', () => {
    const v = prideOf('huolang')!
    v.text = '污染'
    expect(prideOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(prideOf(bad)).toBeNull()
      expect(prideLine(bad)).toBe('')
      expect(prideLevel(bad)).toBe(0)
      expect(isProud(bad)).toBe(false)
    }
  })

  it('prideIds 覆盖全部', () => {
    expect(prideIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('prideLevel / isProud 一致', () => {
    for (const p of NPC_PROFILES) expect(prideLevel(p.id)).toBe(prideOf(p.id)!.level)
    const proud = NPC_PROFILES.find((p) => prideLevel(p.id) >= 7)!
    expect(isProud(proud.id)).toBe(true)
    expect(isProud('nope')).toBe(false)
  })

  it('prideLine 含文字', () => {
    expect(prideLine('huolang')).toContain(prideOf('huolang')!.text)
  })
})
