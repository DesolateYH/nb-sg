import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { COMPAT, compatOf, compatLine, compatScore, isCompatible, compatPairs } from '../shared/social/npcZodiacCompat'

const ids = NPC_PROFILES.map((p) => p.id)

describe('生肖相合', () => {
  it('相合表键值都是有效 NPC 对', () => {
    expect(Object.keys(COMPAT).length).toBeGreaterThan(0)
    for (const key of Object.keys(COMPAT)) {
      const [a, b] = key.split('|')
      expect(ids).toContain(a)
      expect(ids).toContain(b)
    }
  })

  it('compatOf 两序同值，未知给 0', () => {
    const key = Object.keys(COMPAT)[0]
    const [a, b] = key.split('|')
    expect(compatOf(a, b)).toBe(COMPAT[key])
    expect(compatOf(b, a)).toBe(COMPAT[key])
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(compatOf(bad, a)).toBe(0)
      expect(compatLine(bad, a)).toBe('')
      expect(isCompatible(bad, a)).toBe(false)
    }
  })

  it('compatPairs 列全部相合对', () => {
    expect(compatPairs().length).toBe(Object.keys(COMPAT).length)
  })

  it('compatScore 与 compatOf 一致', () => {
    for (const key of Object.keys(COMPAT)) {
      const [a, b] = key.split('|')
      expect(compatScore(a, b)).toBe(COMPAT[key])
    }
  })

  it('isCompatible 只认有分数的对', () => {
    const [a, b] = Object.keys(COMPAT)[0].split('|')
    expect(isCompatible(a, b)).toBe(true)
    expect(isCompatible(a, a)).toBe(false)
    expect(compatLine(a, b).length).toBeGreaterThan(0)
  })
})
