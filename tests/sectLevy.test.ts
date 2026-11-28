import { describe, it, expect } from 'vitest'
import { SECTS } from '../shared/npc/npcSect'
import {
  LEVY_TABLE, levyOf, levyLine, canPayLevy, levyReward, levyRanks,
} from '../shared/jianghu/sectLevy'

describe('门派摊派', () => {
  it('每派都有摊派表，按身份等级递增', () => {
    for (const s of SECTS) {
      const ranks = levyRanks(s.id)
      expect(ranks.length).toBeGreaterThan(0)
      const amounts = ranks.map((r) => levyOf(s.id, r))
      for (let i = 1; i < amounts.length; i++) {
        expect(amounts[i]).toBeGreaterThanOrEqual(amounts[i - 1])
      }
    }
  })

  it('levyOf 按门派与身份取，未知门派 / 身份给 0', () => {
    const s = SECTS[0].id
    expect(levyOf(s, levyRanks(s)[0])).toBeGreaterThan(0)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(levyOf(bad, 'outer')).toBe(0)
      expect(levyLine(bad, 'outer')).toBe('')
      expect(canPayLevy(bad, 'outer', 1000)).toBe(false)
      expect(levyReward(bad, 'outer')).toBe(0)
      expect(levyRanks(bad)).toEqual([])
    }
    expect(levyOf(s, 'nope')).toBe(0)
  })

  it('canPayLevy 需钱够', () => {
    const s = SECTS[0].id
    const rank = levyRanks(s)[0]
    const cost = levyOf(s, rank)
    expect(canPayLevy(s, rank, cost)).toBe(true)
    expect(canPayLevy(s, rank, cost - 1)).toBe(false)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(canPayLevy(s, rank, bad)).toBe(false)
    }
  })

  it('levyReward 是交摊派后的声望回报，正整数', () => {
    for (const s of SECTS) {
      for (const r of levyRanks(s.id)) {
        expect(Number.isInteger(levyReward(s.id, r))).toBe(true)
        expect(levyReward(s.id, r)).toBeGreaterThan(0)
      }
    }
  })

  it('levyLine 含金额', () => {
    const s = SECTS[0].id
    const rank = levyRanks(s)[0]
    expect(levyLine(s, rank)).toContain(String(levyOf(s, rank)))
  })
})
