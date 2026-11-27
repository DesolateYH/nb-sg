import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { BOREDOMS, boredomOf, boredomLine, boredomLevel, isRestless, boredomIds } from '../shared/social/npcBoredom'

describe('NPC 无聊', () => {
  it('每人都有无聊表现', () => {
    for (const p of NPC_PROFILES) {
      const b = boredomOf(p.id)!
      expect(b.text.length).toBeGreaterThan(0)
      expect(b.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('boredomOf 返回副本，未知给 null', () => {
    const b = boredomOf('huolang')!
    b.text = '污染'
    expect(boredomOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(boredomOf(bad)).toBeNull()
      expect(boredomLine(bad)).toBe('')
      expect(boredomLevel(bad)).toBe(0)
      expect(isRestless(bad)).toBe(false)
    }
  })

  it('boredomIds 覆盖全部', () => {
    expect(boredomIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('boredomLevel / isRestless 一致', () => {
    for (const p of NPC_PROFILES) expect(boredomLevel(p.id)).toBe(boredomOf(p.id)!.level)
    const restless = NPC_PROFILES.find((p) => boredomLevel(p.id) >= 6)!
    expect(isRestless(restless.id)).toBe(true)
    expect(isRestless('nope')).toBe(false)
  })

  it('boredomLine 含无聊文字', () => {
    expect(boredomLine('huolang')).toContain(boredomOf('huolang')!.text)
  })
})
