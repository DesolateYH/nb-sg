import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  BONDS, bondOf, bondScore, bondTier, bondLine, bondPairs,
} from '../shared/npc/npcBond'

const ids = NPC_PROFILES.map((p) => p.id)

describe('NPC 羁绊', () => {
  it('羁绊对来自 NPC 档案，无自结对', () => {
    expect(BONDS.length).toBeGreaterThan(0)
    for (const [a, b] of BONDS) {
      expect(ids).toContain(a)
      expect(ids).toContain(b)
      expect(a).not.toBe(b)
    }
  })

  it('bondOf 两序同值，未知给 null', () => {
    const [a, b] = BONDS[0]
    expect(bondOf(a, b)).toEqual(bondOf(b, a))
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(bondOf(bad, a)).toBeNull()
      expect(bondScore(bad, 0, 0)).toBe(0)
      expect(bondTier(bad, 0)).toBe('')
      expect(bondLine(bad, 0)).toBe('')
    }
    expect(bondOf(a, a)).toBeNull()
  })

  it('bondScore 由交谈与赠礼现算，坏值归零', () => {
    expect(bondScore(BONDS[0][0], 10, 2)).toBeGreaterThan(bondScore(BONDS[0][0], 0, 0))
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(bondScore(BONDS[0][0], bad, bad)).toBe(0)
    }
  })

  it('bondTier 按羁绊值分档', () => {
    expect(['stranger', 'familiar', 'close']).toContain(bondTier(BONDS[0][0], 0))
    expect(bondTier(BONDS[0][0], 100)).toBe('close')
  })

  it('bondPairs 与 bondLine 守门', () => {
    expect(bondPairs()).toEqual(BONDS.map((p) => [...p]))
    const [a, b] = BONDS[0]
    expect(bondLine(a, 100)).toContain(bondTier(a, 100))
    expect(bondLine('nope', 100)).toBe('')
  })
})
