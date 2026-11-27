import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { LEGACIES, legacyOf, legacyScore, legacyLine, hasLegacy, legacyIds } from '../shared/npc/npcLegacy'

describe('NPC 传承', () => {
  it('每人都有传承条目', () => {
    for (const p of NPC_PROFILES) {
      const l = legacyOf(p.id)!
      expect(l.id.length).toBeGreaterThan(0)
      expect(l.text.length).toBeGreaterThan(0)
      expect(l.score).toBeGreaterThan(0)
    }
  })

  it('legacyOf 返回副本，未知给 null', () => {
    const l = legacyOf('huolang')!
    l.text = '污染'
    expect(legacyOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(legacyOf(bad)).toBeNull()
      expect(legacyScore(bad)).toBe(0)
      expect(legacyLine(bad)).toBe('')
      expect(hasLegacy(bad)).toBe(false)
    }
  })

  it('legacyScore 与传承一致', () => {
    for (const p of NPC_PROFILES) expect(legacyScore(p.id)).toBe(legacyOf(p.id)!.score)
  })

  it('hasLegacy 与 legacyOf 一致，legacyIds 互不相同', () => {
    for (const p of NPC_PROFILES) expect(hasLegacy(p.id)).toBe(legacyOf(p.id) !== null)
    const ids = legacyIds()
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('legacyLine 含传承文字', () => {
    expect(legacyLine('huolang')).toContain(legacyOf('huolang')!.text)
  })
})
