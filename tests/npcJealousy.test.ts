import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { JEALOUSIES, jealousyOf, jealousyLine, jealousyLevel, isJealous, jealousyIds } from '../shared/social/npcJealousy'

describe('NPC 嫉妒反应', () => {
  it('每人都有嫉妒反应', () => {
    for (const p of NPC_PROFILES) {
      const j = jealousyOf(p.id)!
      expect(j.text.length).toBeGreaterThan(0)
      expect(j.level).toBeGreaterThan(0)
    }
  })

  it('jealousyOf 返回副本，未知给 null', () => {
    const j = jealousyOf('huolang')!
    j.text = '污染'
    expect(jealousyOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(jealousyOf(bad)).toBeNull()
      expect(jealousyLine(bad)).toBe('')
      expect(jealousyLevel(bad)).toBe(0)
      expect(isJealous(bad)).toBe(false)
    }
  })

  it('jealousyIds 覆盖全部', () => {
    expect(jealousyIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('jealousyLevel / isJealous 一致', () => {
    for (const p of NPC_PROFILES) expect(jealousyLevel(p.id)).toBe(jealousyOf(p.id)!.level)
    const jeal = NPC_PROFILES.find((p) => jealousyLevel(p.id) >= 5)!
    expect(isJealous(jeal.id)).toBe(true)
    expect(isJealous('nope')).toBe(false)
  })

  it('jealousyLine 含文字', () => {
    expect(jealousyLine('huolang')).toContain(jealousyOf('huolang')!.text)
  })
})
