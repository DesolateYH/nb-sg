import { describe, it, expect } from 'vitest'
import { SECTS } from '../shared/npc/npcSect'
import {
  STANDING_TIERS, standingOf, standingLine, isFriendly, repForTier,
} from '../shared/jianghu/jianghuStanding'

describe('门派声望立场', () => {
  it('声望档覆盖从敌对到崇敬', () => {
    expect(STANDING_TIERS.length).toBeGreaterThanOrEqual(4)
    for (const t of STANDING_TIERS) expect(t.label.length).toBeGreaterThan(0)
  })

  it('standingOf 按声望落档，坏声望退到中立', () => {
    for (const s of SECTS) {
      expect(standingOf(s.id, 0)).toBe(STANDING_TIERS[2].id)
      expect(standingOf(s.id, NaN)).toBe(standingOf(s.id, 0))
      expect(standingOf(s.id, Infinity)).toBe(standingOf(s.id, 0))
      expect(standingOf(s.id, -1)).toBe(standingOf(s.id, 0))
      expect(standingOf(s.id, 1.5)).toBe(standingOf(s.id, 0))
    }
  })

  it('声望越高档越靠后', () => {
    const s = SECTS[0].id
    expect(standingOf(s, -100)).toBe(STANDING_TIERS[0].id)
    expect(standingOf(s, 100)).toBe(STANDING_TIERS[STANDING_TIERS.length - 1].id)
  })

  it('未知门派 / 原型链键给空', () => {
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(standingOf(bad, 10)).toBe('')
      expect(standingLine(bad, 10)).toBe('')
      expect(isFriendly(bad, 10)).toBe(false)
      expect(repForTier(bad)).toBe(0)
    }
  })

  it('声望低于最低门槛时仍归最低档（不回落到中立）', () => {
    for (const s of SECTS) {
      expect(standingOf(s.id, -101)).toBe(STANDING_TIERS[0].id)
      expect(standingOf(s.id, -1000)).toBe(STANDING_TIERS[0].id)
    }
  })

  it('repForTier 给出该档起点声望', () => {
    for (const t of STANDING_TIERS) expect(repForTier(t.id)).toBe(t.min)
    expect(repForTier('nope')).toBe(0)
  })

  it('isFriendly 只认正面档', () => {
    expect(isFriendly(SECTS[0].id, 100)).toBe(true)
    expect(isFriendly(SECTS[0].id, -100)).toBe(false)
  })
})
