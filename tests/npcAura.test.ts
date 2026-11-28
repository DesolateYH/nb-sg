import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { AURAS, auraOf, auraLine, auraScore, isIntimidating, auraTiers } from '../shared/npc/npcAura'

describe('NPC 气场', () => {
  it('每人都有气场档', () => {
    for (const p of NPC_PROFILES) {
      const a = auraOf(p.id, 0)!
      expect(a.text.length).toBeGreaterThan(0)
      expect(Number.isInteger(a.score)).toBe(true)
    }
  })

  it('auraTiers 列全部气场档，门槛递增', () => {
    const tiers = auraTiers()
    expect(tiers.length).toBeGreaterThan(0)
    for (let i = 1; i < tiers.length; i++) {
      expect(tiers[i].min).toBeGreaterThan(tiers[i - 1].min)
    }
  })

  it('auraOf 随声望变档，坏声望退首档', () => {
    for (const p of NPC_PROFILES) {
      expect(auraOf(p.id, 1000)).not.toEqual(auraOf(p.id, 0))
      for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
        expect(auraOf(p.id, bad)).toEqual(auraOf(p.id, 0))
      }
    }
  })

  it('未知 NPC 守门', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(auraOf(bad, 0)).toBeNull()
      expect(auraLine(bad, 0)).toBe('')
      expect(auraScore(bad, 0)).toBe(0)
      expect(isIntimidating(bad, 0)).toBe(false)
    }
  })

  it('auraScore / auraLine / isIntimidating 一致', () => {
    const p = NPC_PROFILES[0].id
    expect(auraScore(p, 0)).toBe(auraOf(p, 0)!.score)
    expect(auraLine(p, 0)).toContain(auraOf(p, 0)!.text)
    expect(isIntimidating(p, 1000)).toBe(auraScore(p, 1000) >= 3)
  })
})
