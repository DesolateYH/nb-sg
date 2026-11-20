import { describe, expect, it } from 'vitest'
import { ARENA_BASE_RATING } from '../shared/arenaRating'
import {
  SEASON_EPOCH_MS,
  SEASON_MS,
  seasonDecay,
  seasonEndMs,
  seasonIndexOf,
  seasonRemainingMs,
  seasonStartMs,
} from '../shared/arenaSeason'

describe('arena seasons (pure time math, demo-created)', () => {
  it('season index is 1 at the epoch and advances each season', () => {
    expect(seasonIndexOf(SEASON_EPOCH_MS)).toBe(1)
    expect(seasonIndexOf(SEASON_EPOCH_MS + SEASON_MS)).toBe(2)
    expect(seasonIndexOf(SEASON_EPOCH_MS + 2.5 * SEASON_MS)).toBe(3)
  })

  it('times before the epoch belong to season 1; non-finite is invalid (0)', () => {
    expect(seasonIndexOf(SEASON_EPOCH_MS - 1)).toBe(1)
    expect(seasonIndexOf(0)).toBe(1)
    expect(seasonIndexOf(NaN)).toBe(0)
    expect(seasonIndexOf(Infinity)).toBe(0)
  })

  it('seasonStartMs / seasonEndMs are inverses and reject bad indices', () => {
    expect(seasonStartMs(1)).toBe(SEASON_EPOCH_MS)
    expect(seasonEndMs(1)).toBe(SEASON_EPOCH_MS + SEASON_MS)
    expect(seasonStartMs(2)).toBe(seasonEndMs(1))
    const s3 = seasonStartMs(3)
    const e3 = seasonEndMs(3)
    expect(s3).not.toBeNull()
    expect(e3).not.toBeNull()
    if (s3 !== null && e3 !== null) expect(e3 - s3).toBe(SEASON_MS)
    expect(seasonStartMs(0)).toBeNull()
    expect(seasonStartMs(1.5)).toBeNull()
    expect(seasonStartMs(NaN)).toBeNull()
  })

  it('seasonRemainingMs counts down within a season and wraps at the boundary', () => {
    expect(seasonRemainingMs(SEASON_EPOCH_MS)).toBe(SEASON_MS)
    expect(seasonRemainingMs(SEASON_EPOCH_MS + SEASON_MS - 1)).toBe(1)
    expect(seasonRemainingMs(SEASON_EPOCH_MS + SEASON_MS)).toBe(SEASON_MS)
    expect(seasonRemainingMs(NaN)).toBe(0)
  })

  it('seasonDecay leaves rating unchanged at 0 seasons away', () => {
    expect(seasonDecay(1400, 0)).toBe(1400)
    expect(seasonDecay(1400, -3)).toBe(1400)
    expect(seasonDecay(NaN, 1)).toBe(ARENA_BASE_RATING)
  })

  it('seasonDecay pulls rating toward base and never goes negative', () => {
    expect(seasonDecay(1400, 1)).toBe(ARENA_BASE_RATING + Math.round(400 * 0.8))
    expect(seasonDecay(1400, 2)).toBe(ARENA_BASE_RATING + Math.round(400 * 0.64))
    // 低于基准分的会被往回拉高，不是停在原值；真要触底得给负分
    expect(seasonDecay(-1000, 1)).toBe(0)
    // 即便不衰减（0 季 / 非法 seasonsAway），下界 0 也必须成立
    expect(seasonDecay(-1000, 0)).toBe(0)
    expect(seasonDecay(-1000, NaN)).toBe(0)
    expect(seasonDecay(-1000, -3)).toBe(0)
    expect(seasonDecay(1400, 100)).toBe(ARENA_BASE_RATING)
  })

  it('seasonDecay guards bad seasonsAway', () => {
    expect(seasonDecay(1400, NaN)).toBe(1400)
    expect(seasonDecay(1400, Infinity)).toBe(1400)
    expect(seasonDecay(1400, 1.9)).toBe(seasonDecay(1400, 1))
  })
})
