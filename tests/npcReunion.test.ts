import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  REUNIONS, reunionOf, reunionTier, reunionLine, isReunion, reunionTiers,
} from '../shared/npc/npcReunion'

describe('NPC 重逢', () => {
  it('每人都有重逢台词', () => {
    for (const p of NPC_PROFILES) {
      for (const t of reunionTiers()) expect(reunionOf(p.id, t).length).toBeGreaterThan(0)
    }
  })

  it('reunionOf 双向守门', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(reunionOf(bad, 'short')).toBe('')
      expect(reunionTier(bad, 0)).toBe('')
      expect(reunionLine(bad, 0)).toBe('')
      expect(isReunion(bad, 'x')).toBe(false)
    }
    expect(reunionOf('huolang', 'nope')).toBe('')
  })

  it('reunionTiers 含短中长三档', () => {
    const tiers = reunionTiers()
    expect(tiers.length).toBeGreaterThanOrEqual(3)
    expect(tiers).toContain('short')
    expect(tiers).toContain('long')
  })

  it('reunionTier 按离开时长分档，坏值退首档', () => {
    const short = reunionTier('huolang', 0)
    expect(reunionTier('huolang', 100000)).not.toBe(short)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(reunionTier('huolang', bad)).toBe(short)
    }
  })

  it('isReunion / reunionLine 守门', () => {
    const t = reunionTiers()[0]
    expect(isReunion('huolang', reunionOf('huolang', t))).toBe(true)
    expect(isReunion('huolang', 'nope')).toBe(false)
    expect(reunionLine('huolang', 0).length).toBeGreaterThan(0)
  })
})
