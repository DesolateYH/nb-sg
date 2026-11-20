import { describe, expect, it } from 'vitest'
import {
  ARENA_BASE_RATING,
  ARENA_K,
  applyRating,
  ratingDelta,
  winProbability,
} from '../shared/arenaRating'

describe('arena rating (demo-created Elo)', () => {
  it('equal ratings give a 50% expected win', () => {
    expect(winProbability(1000, 1000)).toBe(0.5)
  })

  it('higher rating is favored, lower is underdog', () => {
    expect(winProbability(1200, 1000)).toBeGreaterThan(0.5)
    expect(winProbability(800, 1000)).toBeLessThan(0.5)
  })

  it('expected scores are symmetric around 0.5', () => {
    expect(winProbability(1300, 900) + winProbability(900, 1300)).toBeCloseTo(1, 10)
  })

  it('non-finite ratings degrade to a neutral 0.5 guess', () => {
    expect(winProbability(NaN, 1000)).toBe(0.5)
    expect(winProbability(1000, Infinity)).toBe(0.5)
    expect(winProbability(-Infinity, 1000)).toBe(0.5)
  })

  it('extreme finite gaps stay finite and bounded to [0,1]', () => {
    const huge = winProbability(1e308, -1e308)
    const tiny = winProbability(-1e308, 1e308)
    expect(Number.isFinite(huge)).toBe(true)
    expect(Number.isFinite(tiny)).toBe(true)
    expect(huge).toBeLessThanOrEqual(1)
    expect(tiny).toBeGreaterThanOrEqual(0)
  })

  it('win/loss against an equal opponent moves K/2 points', () => {
    expect(ratingDelta(1000, 1000, true)).toBe(ARENA_K / 2)
    expect(ratingDelta(1000, 1000, false)).toBe(-ARENA_K / 2)
  })

  it('beating a much stronger player gains more than beating an equal one', () => {
    expect(ratingDelta(1000, 1600, true)).toBeGreaterThan(
      ratingDelta(1000, 1000, true),
    )
  })

  it('never moves more than K points in one match', () => {
    for (const r of [0, 500, 1000, 2000, 5000]) {
      for (const o of [0, 1000, 3000]) {
        expect(Math.abs(ratingDelta(r, o, true))).toBeLessThanOrEqual(ARENA_K)
        expect(Math.abs(ratingDelta(r, o, false))).toBeLessThanOrEqual(ARENA_K)
      }
    }
  })

  it('applyRating raises on win, lowers on loss, and never goes negative', () => {
    expect(applyRating(1000, 1000, true)).toBeGreaterThan(1000)
    expect(applyRating(1000, 1000, false)).toBeLessThan(1000)
    // 输给远强于自己的对手几乎不扣分（Elo：本就被看好会输）
    expect(applyRating(10, 3000, false)).toBe(10)
    // 输给弱于自己的对手才会被扣到 0 下限
    expect(applyRating(5, 0, false)).toBe(0)
  })

  it('a corrupt rating restarts at the base rating', () => {
    expect(applyRating(NaN, 1000, true)).toBe(ARENA_BASE_RATING)
    expect(applyRating(Infinity, 1000, false)).toBe(ARENA_BASE_RATING)
  })
})
