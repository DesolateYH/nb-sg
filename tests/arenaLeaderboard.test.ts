import { describe, expect, it } from 'vitest'
import {
  assignRanks,
  leaderboardSort,
  rankOfId,
  topN,
  type LeaderboardEntry,
} from '../shared/arenaLeaderboard'

const e = (id: string, rating: number, wins: number): LeaderboardEntry => ({ id, rating, wins })

describe('arena leaderboard (pure sorting)', () => {
  it('sorts by rating descending', () => {
    expect(leaderboardSort([e('a', 1000, 0), e('b', 1400, 0), e('c', 1200, 0)]).map((x) => x.id)).toEqual(['b', 'c', 'a'])
  })

  it('breaks rating ties by wins descending', () => {
    expect(leaderboardSort([e('a', 1200, 3), e('b', 1200, 9), e('c', 1200, 5)]).map((x) => x.id)).toEqual(['b', 'c', 'a'])
  })

  it('breaks full ties by id ascending for determinism', () => {
    expect(leaderboardSort([e('z', 1200, 5), e('a', 1200, 5), e('m', 1200, 5)]).map((x) => x.id)).toEqual(['a', 'm', 'z'])
  })

  it('pushes non-finite ratings to the bottom and treats bad wins as 0', () => {
    const sorted = leaderboardSort([e('nan', NaN, 100), e('inf', Infinity, 100), e('ok', 900, 0)])
    expect(sorted.map((x) => x.id)).toEqual(['ok', 'inf', 'nan'])
  })

  it('does not mutate the input array', () => {
    const input = [e('a', 1000, 0), e('b', 1400, 0)]
    const copy = input.slice()
    leaderboardSort(input)
    expect(input).toEqual(copy)
  })

  it('handles empty and non-array input', () => {
    expect(leaderboardSort([])).toEqual([])
    expect(leaderboardSort(null as unknown as LeaderboardEntry[])).toEqual([])
  })

  it('assignRanks gives 1-based ranks in sorted order', () => {
    const ranked = assignRanks([e('a', 1000, 0), e('b', 1400, 0), e('c', 1200, 0)])
    expect(ranked.map((x) => [x.id, x.rank])).toEqual([['b', 1], ['c', 2], ['a', 3]])
  })

  it('topN returns the top slice and guards bad n', () => {
    const pool = [e('a', 1000, 0), e('b', 1400, 0), e('c', 1200, 0)]
    expect(topN(pool, 2).map((x) => x.id)).toEqual(['b', 'c'])
    expect(topN(pool, 0)).toEqual([])
    expect(topN(pool, -1)).toEqual([])
    expect(topN(pool, NaN)).toEqual([])
    expect(topN(pool, 1.9).map((x) => x.id)).toEqual(['b'])
    expect(topN(pool, 99)).toHaveLength(3)
  })

  it('rankOfId finds the 1-based rank or -1', () => {
    const pool = [e('a', 1000, 0), e('b', 1400, 0), e('c', 1200, 0)]
    expect(rankOfId(pool, 'b')).toBe(1)
    expect(rankOfId(pool, 'a')).toBe(3)
    expect(rankOfId(pool, 'missing')).toBe(-1)
    expect(rankOfId(pool, 123 as unknown as string)).toBe(-1)
  })

  it('rankOfId tolerates null/undefined entries that the sort tolerates', () => {
    // 排序把 null 当作空 id 沉底；rankOfId 不能因为读 null.id 而崩
    const pool = [null, e('a', NaN, 0)] as unknown as LeaderboardEntry[]
    expect(() => rankOfId(pool, 'a')).not.toThrow()
    expect(rankOfId(pool, 'a')).toBe(2)
    expect(rankOfId([null, undefined] as unknown as LeaderboardEntry[], 'x')).toBe(-1)
  })
})
