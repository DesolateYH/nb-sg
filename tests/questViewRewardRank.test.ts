import { describe, it, expect } from 'vitest'
import * as qv from '../shared/questView'

describe('questView.bountyRewardRank', () => {
  it('ranks the 8 bounties by bountyScore descending', () => {
    const rank = qv.bountyRewardRank()
    expect(rank.length).toBe(8)
    for (let i = 1; i < rank.length; i++) {
      expect(rank[i - 1].score).toBeGreaterThanOrEqual(rank[i].score)
    }
    // 小红猪每只收益最高：(420 + 340*0.5)/5 = 118
    expect(rank[0].id).toBe('xiaohongzhu')
    expect(rank[0].score).toBeCloseTo(118, 5)
  })

  it('does not mutate the BOUNTIES table', () => {
    const before = JSON.stringify(qv.bountyRewardRank())
    qv.bountyRewardRank()
    expect(JSON.stringify(qv.bountyRewardRank())).toBe(before)
  })
})
