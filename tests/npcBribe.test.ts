import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { BRIBES, bribeOf, bribeAccept, bribeLine, isBribable, bribeIds } from '../shared/social/npcBribe'

describe('NPC 贿赂', () => {
  it('每人都有贿赂门槛', () => {
    for (const p of NPC_PROFILES) {
      const b = bribeOf(p.id)!
      expect(b.min).toBeGreaterThan(0)
      expect(b.text.length).toBeGreaterThan(0)
    }
  })

  it('bribeOf 返回副本，未知给 null', () => {
    const b = bribeOf('huolang')!
    b.text = '污染'
    expect(bribeOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(bribeOf(bad)).toBeNull()
      expect(bribeAccept(bad, 100)).toBe(false)
      expect(bribeLine(bad)).toBe('')
      expect(isBribable(bad)).toBe(false)
    }
  })

  it('bribeIds 覆盖全部', () => {
    expect(bribeIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('bribeAccept 钱够才收', () => {
    const b = bribeOf('huolang')!
    expect(bribeAccept('huolang', b.min)).toBe(true)
    expect(bribeAccept('huolang', b.min - 1)).toBe(false)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(bribeAccept('huolang', bad)).toBe(false)
    }
  })

  it('isBribable / bribeLine 守门', () => {
    for (const p of NPC_PROFILES) expect(isBribable(p.id)).toBe(true)
    expect(isBribable('nope')).toBe(false)
    expect(bribeLine('huolang')).toContain(bribeOf('huolang')!.text)
  })
})
