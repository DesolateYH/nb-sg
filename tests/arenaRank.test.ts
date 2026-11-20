import { describe, expect, it } from 'vitest'
import {
  ARENA_TIERS,
  divisionOf,
  rankLabel,
  rankOf,
  tierIndex,
  tierOf,
} from '../shared/arenaRank'

describe('arena rank tiers (demo-created thresholds)', () => {
  it('tier table is ordered by ascending minimum rating', () => {
    for (let i = 1; i < ARENA_TIERS.length; i++) {
      expect(ARENA_TIERS[i].min).toBeGreaterThan(ARENA_TIERS[i - 1].min)
    }
  })

  it('rating maps to the right tier at exact boundaries', () => {
    expect(tierOf(0)?.id).toBe('bronze')
    expect(tierOf(999)?.id).toBe('bronze')
    expect(tierOf(1000)?.id).toBe('silver')
    expect(tierOf(1199)?.id).toBe('silver')
    expect(tierOf(1200)?.id).toBe('gold')
    expect(tierOf(1400)?.id).toBe('platinum')
    expect(tierOf(1600)?.id).toBe('diamond')
    expect(tierOf(1800)?.id).toBe('king')
  })

  it('ratings above the top tier stay king; negative stays bronze', () => {
    expect(tierOf(1e308)?.id).toBe('king')
    expect(tierOf(-50)?.id).toBe('bronze')
  })

  it('tierIndex agrees with tierOf and is monotonic', () => {
    expect(tierIndex(1000)).toBe(1)
    expect(tierIndex(1800)).toBe(5)
    let prev = -1
    for (const r of [0, 500, 999, 1000, 1199, 1200, 1400, 1600, 1800, 5000]) {
      const i = tierIndex(r)
      expect(i).toBeGreaterThanOrEqual(prev)
      expect(ARENA_TIERS[i].id).toBe(tierOf(r)?.id)
      prev = i
    }
  })

  it('non-finite ratings have no tier/rank and an empty label', () => {
    expect(tierOf(NaN)).toBeNull()
    expect(tierOf(Infinity)).toBeNull()
    expect(tierIndex(NaN)).toBe(-1)
    expect(rankOf(NaN)).toBeNull()
    expect(rankLabel(NaN)).toBe('')
  })

  it('divisions are 1..4 within a tier and clamp at boundaries', () => {
    expect(divisionOf(1000)).toBe(1)
    expect(divisionOf(1199)).toBe(4)
    expect(divisionOf(1200)).toBe(1)
    expect(divisionOf(999)).toBe(4)
    expect(divisionOf(-50)).toBe(1)
    expect(divisionOf(1e308)).toBe(1)
  })

  it('king has a single division (no subdivisions)', () => {
    expect(ARENA_TIERS[ARENA_TIERS.length - 1].divisions).toBe(1)
    expect(divisionOf(1800)).toBe(1)
    expect(divisionOf(5000)).toBe(1)
  })

  it('rankLabel renders name + roman division, king is bare', () => {
    expect(rankLabel(1000)).toBe('白银 I')
    expect(rankLabel(1199)).toBe('白银 IV')
    expect(rankLabel(1200)).toBe('黄金 I')
    expect(rankLabel(1800)).toBe('王者')
  })

  it('rankOf carries consistent tier identity and division', () => {
    const r = rankOf(1250)
    expect(r).not.toBeNull()
    expect(r?.tierId).toBe('gold')
    expect(r?.tierName).toBe('黄金')
    expect(r?.division).toBe(divisionOf(1250))
    expect(r?.tierIndex).toBe(2)
  })
})
