import { describe, expect, it } from 'vitest'
import { ARENA_BASE_RATING, ARENA_K } from '../shared/arenaRating'
import {
  STREAK_BONUS_CAP,
  settleMatch,
  streakBonus,
  type SettlementInput,
} from '../shared/arenaSettlement'

const input = (over: Partial<SettlementInput> = {}): SettlementInput => ({
  rating: 1000,
  oppRating: 1000,
  won: true,
  streak: 0,
  ...over,
})

describe('arena settlement (pure settle, demo-created streak bonus)', () => {
  it('a win over an equal opponent gains K/2 and starts the streak', () => {
    const r = settleMatch(input())
    expect(r.delta).toBe(ARENA_K / 2)
    expect(r.ratingAfter).toBe(1000 + ARENA_K / 2)
    expect(r.streakAfter).toBe(1)
    expect(r.bonus).toBe(0)
  })

  it('a loss over an equal opponent drops K/2 and clears the streak', () => {
    const r = settleMatch(input({ won: false, streak: 5 }))
    expect(r.delta).toBe(-ARENA_K / 2)
    expect(r.streakAfter).toBe(0)
    expect(r.bonus).toBe(0)
  })

  it('a win streak adds a small per-win bonus on top of the base delta', () => {
    const r = settleMatch(input({ streak: 2 }))
    expect(r.bonus).toBe(streakBonus(2))
    expect(r.delta).toBe(ARENA_K / 2 + streakBonus(2))
    expect(r.streakAfter).toBe(3)
  })

  it('streak bonus is capped', () => {
    expect(streakBonus(100)).toBe(STREAK_BONUS_CAP)
    expect(settleMatch(input({ streak: 100 })).bonus).toBe(STREAK_BONUS_CAP)
  })

  it('bad streak values are sanitized to zero', () => {
    expect(streakBonus(NaN)).toBe(0)
    expect(streakBonus(-3)).toBe(0)
    expect(streakBonus(1.9)).toBe(2) // floor(1.9)=1 -> one step of 2
    expect(settleMatch(input({ streak: NaN })).streakAfter).toBe(1)
    expect(settleMatch(input({ streak: -5 })).streakAfter).toBe(1)
  })

  it('a corrupt rating restarts at the base rating', () => {
    const r = settleMatch(input({ rating: NaN }))
    expect(r.ratingBefore).toBe(ARENA_BASE_RATING)
    expect(Number.isFinite(r.ratingAfter)).toBe(true)
  })

  it('ratingAfter never goes negative and equals before + delta', () => {
    const r = settleMatch(input({ rating: 5, oppRating: 0, won: false }))
    expect(r.ratingAfter).toBe(0)
    const r2 = settleMatch(input({ rating: 1200, oppRating: 900, won: true, streak: 3 }))
    expect(r2.ratingAfter).toBe(r2.ratingBefore + r2.delta)
  })

  it('a non-finite opponent rating still yields a finite result', () => {
    for (const opp of [NaN, Infinity, -Infinity]) {
      const r = settleMatch(input({ oppRating: opp }))
      expect(Number.isFinite(r.delta)).toBe(true)
      expect(Number.isFinite(r.ratingAfter)).toBe(true)
    }
  })
})
