import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { OMENS, omenOf, omenLine, omenWeight, isIllOmen, omenIds } from '../shared/rumor/npcOmen'

describe('NPC 预兆', () => {
  it('每人都有预兆', () => {
    for (const p of NPC_PROFILES) {
      const o = omenOf(p.id)!
      expect(o.text.length).toBeGreaterThan(0)
      expect(Number.isInteger(o.weight)).toBe(true)
    }
  })

  it('omenOf 返回副本，未知给 null', () => {
    const o = omenOf('huolang')!
    o.text = '污染'
    expect(omenOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(omenOf(bad)).toBeNull()
      expect(omenLine(bad)).toBe('')
      expect(omenWeight(bad)).toBe(0)
      expect(isIllOmen(bad)).toBe(false)
    }
  })

  it('omenIds 覆盖全部', () => {
    expect(omenIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('omenWeight / isIllOmen 一致', () => {
    for (const p of NPC_PROFILES) expect(omenWeight(p.id)).toBe(omenOf(p.id)!.weight)
    const ill = NPC_PROFILES.find((p) => omenWeight(p.id) < 0)!
    expect(isIllOmen(ill.id)).toBe(true)
    expect(isIllOmen('nope')).toBe(false)
  })

  it('omenLine 含预兆文字', () => {
    expect(omenLine('huolang')).toContain(omenOf('huolang')!.text)
  })
})
