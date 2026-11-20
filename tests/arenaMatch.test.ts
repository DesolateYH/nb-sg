import { describe, expect, it } from 'vitest'
import {
  MATCH_MAX_GAP,
  bestOpponent,
  isFairMatch,
  matchGap,
  matchQuality,
  type MatchCandidate,
} from '../shared/arenaMatch'

describe('arena matchmaking (demo-created fairness)', () => {
  it('matchGap is the absolute rating difference', () => {
    expect(matchGap(1000, 1300)).toBe(300)
    expect(matchGap(1300, 1000)).toBe(300)
    expect(matchGap(1000, 1000)).toBe(0)
  })

  it('matchGap treats non-finite ratings as an unbounded gap', () => {
    expect(matchGap(NaN, 1000)).toBe(Infinity)
    expect(matchGap(1000, Infinity)).toBe(Infinity)
  })

  it('matchQuality is 1 for equals, 0 at or beyond the tolerance', () => {
    expect(matchQuality(1000, 1000)).toBe(1)
    expect(matchQuality(1000, 1000 + MATCH_MAX_GAP / 2)).toBeCloseTo(0.5, 10)
    expect(matchQuality(1000, 1000 + MATCH_MAX_GAP)).toBe(0)
    expect(matchQuality(1000, 1000 + MATCH_MAX_GAP + 1)).toBe(0)
  })

  it('extreme finite gaps clamp matchQuality to 0, never NaN', () => {
    expect(matchQuality(1e308, -1e308)).toBe(0)
    expect(Number.isNaN(matchQuality(1e308, -1e308))).toBe(false)
  })

  it('isFairMatch honours the tolerance at its boundary and rejects bad input', () => {
    expect(isFairMatch(1000, 1000 + MATCH_MAX_GAP)).toBe(true)
    expect(isFairMatch(1000, 1000 + MATCH_MAX_GAP + 1)).toBe(false)
    expect(isFairMatch(1000, 1000, 50)).toBe(true)
    expect(isFairMatch(1000, 1100, 50)).toBe(false)
    expect(isFairMatch(NaN, 1000)).toBe(false)
    expect(isFairMatch(1000, 1000, -1)).toBe(false)
  })

  it('bestOpponent picks the closest fair candidate', () => {
    const pool: MatchCandidate[] = [
      { id: 'far', rating: 1800 },
      { id: 'near', rating: 1070 },
      { id: 'mid', rating: 1150 },
    ]
    expect(bestOpponent(1000, pool)).toBe('near')
  })

  it('bestOpponent ignores out-of-tolerance and invalid candidates', () => {
    const pool = [
      { id: 'far', rating: 5000 },
      { id: 'bad', rating: NaN },
      { id: 'ok', rating: 1200 },
    ]
    expect(bestOpponent(1000, pool)).toBe('ok')
    expect(bestOpponent(1000, [{ id: 'far', rating: 5000 }])).toBeNull()
  })

  it('bestOpponent breaks equal-gap ties deterministically by id', () => {
    const pool = [
      { id: 'b', rating: 1100 },
      { id: 'a', rating: 900 },
    ]
    expect(bestOpponent(1000, pool)).toBe('a')
  })

  it('bestOpponent returns null for invalid me/tolerance/pool', () => {
    expect(bestOpponent(NaN, [{ id: 'x', rating: 1000 }])).toBeNull()
    expect(bestOpponent(1000, [])).toBeNull()
    expect(bestOpponent(1000, [{ id: 'x', rating: 1000 }], -1)).toBeNull()
    expect(bestOpponent(1000, null as unknown as MatchCandidate[])).toBeNull()
  })

  it('custom tolerance widens the acceptable pool', () => {
    const pool = [{ id: 'x', rating: 1300 }]
    expect(bestOpponent(1000, pool, 200)).toBeNull()
    expect(bestOpponent(1000, pool, 400)).toBe('x')
  })
})
