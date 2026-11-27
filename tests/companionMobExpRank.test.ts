import { describe, it, expect } from 'vitest'
import { mobExpRank } from '../shared/companion/mobExpRank'
import { MOBS } from '../shared/mobs'

describe('mobExpRank', () => {
  it('ranks by exp per second and respects level', () => {
    const rows = mobExpRank(100, 5, 3)
    expect(rows.length).toBe(3)
    expect(rows[0].expPerSec).toBeGreaterThanOrEqual(rows[1].expPerSec)
    expect(rows.every((r) => MOBS[r.type].level <= 5)).toBe(true)
  })
  it('bad dps or level gives empty', () => {
    expect(mobExpRank(NaN, 60, 3)).toEqual([])
    expect(mobExpRank(100, NaN, 3)).toEqual([])
    expect(mobExpRank(100, 60, 0)).toEqual([])
  })
})
