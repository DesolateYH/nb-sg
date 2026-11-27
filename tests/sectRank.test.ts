import { describe, it, expect } from 'vitest'
import { SECTS } from '../shared/npc/npcSect'
import { sectInfluence } from '../shared/npc/npcSect'
import { RANK, rankOf, rankLine, rankScore, isTop, rankIds } from '../shared/jianghu/sectRank'

const sects = SECTS.map((s) => s.id)

describe('门派排名', () => {
  it('榜单覆盖全部门派且按分降序', () => {
    expect(RANK.length).toBe(sects.length)
    for (let i = 1; i < RANK.length; i++) {
      expect(RANK[i - 1].score).toBeGreaterThanOrEqual(RANK[i].score)
    }
  })

  it('rankOf 给出名次（从 1 起），未知给 0', () => {
    for (const row of RANK) expect(rankOf(row.id)).toBe(row.rank)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(rankOf(bad)).toBe(0)
      expect(rankLine(bad)).toBe('')
      expect(rankScore(bad)).toBe(0)
      expect(isTop(bad)).toBe(false)
    }
  })

  it('rankScore 用门派影响度现算', () => {
    for (const id of sects) expect(rankScore(id)).toBe(sectInfluence(id))
  })

  it('rankIds / isTop 一致', () => {
    expect(rankIds()).toEqual(RANK.map((r) => r.id))
    expect(isTop(RANK[0].id)).toBe(true)
    expect(isTop(RANK[RANK.length - 1].id)).toBe(false)
  })

  it('rankLine 含名次', () => {
    expect(rankLine(RANK[0].id)).toContain('1')
  })
})
