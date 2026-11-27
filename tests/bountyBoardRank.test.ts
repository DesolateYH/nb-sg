import { describe, it, expect } from 'vitest'
import { COMMISSIONS } from '../shared/jianghu/bountyCommission'
import {
  BOARD_RANK, rankOf, topBounties, rankLine, rankScore,
} from '../shared/jianghu/bountyBoardRank'

describe('悬赏榜排名', () => {
  it('榜单由委托现算，覆盖全部委托', () => {
    expect(BOARD_RANK.length).toBe(COMMISSIONS.length)
    for (let i = 1; i < BOARD_RANK.length; i++) {
      expect(BOARD_RANK[i - 1].score).toBeGreaterThanOrEqual(BOARD_RANK[i].score)
    }
  })

  it('rankOf 给出排名（从 1 起），未知给 0', () => {
    for (const row of BOARD_RANK) expect(rankOf(row.id)).toBe(row.rank)
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(rankOf(bad)).toBe(0)
      expect(rankScore(bad)).toBe(0)
      expect(rankLine(bad)).toBe('')
    }
  })

  it('topBounties 取前 n，坏 n 退到 1', () => {
    expect(topBounties(1).length).toBe(1)
    expect(topBounties(100).length).toBe(COMMISSIONS.length)
    for (const bad of [NaN, -1, 1.5, Infinity, 'x'] as any[]) {
      expect(topBounties(bad).length).toBe(1)
    }
  })

  it('rankScore 用赏钱与经验现算', () => {
    for (const row of BOARD_RANK) {
      const c = COMMISSIONS.find((x) => x.id === row.id)!
      expect(rankScore(row.id)).toBe(c.wuzhu + c.exp)
    }
  })

  it('rankLine 含排名与 id', () => {
    const id = BOARD_RANK[0].id
    expect(rankLine(id)).toContain(id)
    expect(rankLine(id)).toContain('1')
  })
})
