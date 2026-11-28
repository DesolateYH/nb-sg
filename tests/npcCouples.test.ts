import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  COUPLES, coupleOf, matchScore, coupleLine, isCouple, couplePairs,
} from '../shared/npc/npcCouples'

const ids = NPC_PROFILES.map((p) => p.id)

describe('江湖姻缘', () => {
  it('姻缘对都是有效 NPC，无自配', () => {
    expect(COUPLES.length).toBeGreaterThan(0)
    for (const [a, b] of COUPLES) {
      expect(ids).toContain(a)
      expect(ids).toContain(b)
      expect(a).not.toBe(b)
    }
  })

  it('coupleOf 两序同值，未知给 null', () => {
    const [a, b] = COUPLES[0]
    expect(coupleOf(a, b)).toEqual(coupleOf(b, a))
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(coupleOf(bad, a)).toBeNull()
      expect(matchScore(bad, a)).toBe(0)
      expect(coupleLine(bad, a)).toBe('')
      expect(isCouple(bad, a)).toBe(false)
    }
    expect(coupleOf(a, a)).toBeNull()
  })

  it('matchScore 是整数且为正', () => {
    for (const [a, b] of COUPLES) {
      expect(Number.isInteger(matchScore(a, b))).toBe(true)
      expect(matchScore(a, b)).toBeGreaterThan(0)
    }
    expect(matchScore(ids[0], ids[0])).toBe(0)
  })

  it('couplePairs 列全部姻缘对', () => {
    expect(couplePairs()).toEqual(COUPLES.map((p) => [...p]))
  })

  it('isCouple / coupleLine 守门', () => {
    const [a, b] = COUPLES[0]
    expect(isCouple(a, b)).toBe(true)
    expect(isCouple(a, a)).toBe(false)
    expect(coupleLine(a, b).length).toBeGreaterThan(0)
  })
})
