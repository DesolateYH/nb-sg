import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { SCENTS, scentOf, scentLine, scentStrength, isPungent, scentIds } from '../shared/npc/npcScent'

describe('NPC 气息', () => {
  it('每人都有气息', () => {
    for (const p of NPC_PROFILES) {
      const s = scentOf(p.id)!
      expect(s.text.length).toBeGreaterThan(0)
      expect(s.strength).toBeGreaterThanOrEqual(0)
    }
  })

  it('scentOf 返回副本，未知给 null', () => {
    const s = scentOf('huolang')!
    s.text = '污染'
    expect(scentOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(scentOf(bad)).toBeNull()
      expect(scentLine(bad)).toBe('')
      expect(scentStrength(bad)).toBe(0)
      expect(isPungent(bad)).toBe(false)
    }
  })

  it('scentIds 覆盖全部 NPC', () => {
    expect(scentIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('scentLine / scentStrength 与气息一致', () => {
    for (const p of NPC_PROFILES) {
      expect(scentLine(p.id)).toContain(scentOf(p.id)!.text)
      expect(scentStrength(p.id)).toBe(scentOf(p.id)!.strength)
    }
  })

  it('isPungent 只认浓烈气息', () => {
    const strong = NPC_PROFILES.find((p) => scentStrength(p.id) >= 3)!
    expect(isPungent(strong.id)).toBe(true)
    expect(isPungent('nope')).toBe(false)
  })
})
