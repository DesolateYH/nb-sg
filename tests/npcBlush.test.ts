import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { BLUSHES, blushOf, blushLine, blushLevel, isShy, blushIds } from '../shared/social/npcBlush'

describe('NPC 害羞反应', () => {
  it('每人都有害羞反应', () => {
    for (const p of NPC_PROFILES) {
      const b = blushOf(p.id)!
      expect(b.text.length).toBeGreaterThan(0)
      expect(b.level).toBeGreaterThan(0)
    }
  })

  it('blushOf 返回副本，未知给 null', () => {
    const b = blushOf('huolang')!
    b.text = '污染'
    expect(blushOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(blushOf(bad)).toBeNull()
      expect(blushLine(bad)).toBe('')
      expect(blushLevel(bad)).toBe(0)
      expect(isShy(bad)).toBe(false)
    }
  })

  it('blushIds 覆盖全部', () => {
    expect(blushIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('blushLevel / isShy 一致', () => {
    for (const p of NPC_PROFILES) expect(blushLevel(p.id)).toBe(blushOf(p.id)!.level)
    const shy = NPC_PROFILES.find((p) => blushLevel(p.id) >= 3)!
    expect(isShy(shy.id)).toBe(true)
    expect(isShy('nope')).toBe(false)
  })

  it('blushLine 含文字', () => {
    expect(blushLine('huolang')).toContain(blushOf('huolang')!.text)
  })
})
