import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { ACCENTS, accentOf, accentText, accentStrength, isStrongAccent, accentIds } from '../shared/dialogueview/npcAccentStrength'

describe('口音浓淡', () => {
  it('每人都有口音档', () => {
    for (const p of NPC_PROFILES) {
      const a = accentOf(p.id)!
      expect(a.text.length).toBeGreaterThan(0)
      expect(a.strength).toBeGreaterThanOrEqual(0)
    }
  })

  it('accentOf 返回副本，未知给 null', () => {
    const a = accentOf('huolang')!
    a.text = '污染'
    expect(accentOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(accentOf(bad)).toBeNull()
      expect(accentText(bad)).toBe('')
      expect(accentStrength(bad)).toBe(0)
      expect(isStrongAccent(bad)).toBe(false)
    }
  })

  it('accentIds 覆盖全部 NPC', () => {
    expect(accentIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('accentText / accentStrength 与口音一致', () => {
    for (const p of NPC_PROFILES) {
      expect(accentText(p.id)).toBe(accentOf(p.id)!.text)
      expect(accentStrength(p.id)).toBe(accentOf(p.id)!.strength)
    }
  })

  it('isStrongAccent 只认浓口音', () => {
    const strong = NPC_PROFILES.find((p) => accentStrength(p.id) >= 3)!
    expect(isStrongAccent(strong.id)).toBe(true)
    expect(isStrongAccent('nope')).toBe(false)
  })
})
