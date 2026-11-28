import { describe, it, expect } from 'vitest'
import { BOUNTIES } from '../shared/bounty'
import {
  COMMISSIONS, commissionOf, commissionsForLevel, commissionYield,
  commissionLine, difficultyOf,
} from '../shared/jianghu/bountyCommission'

describe('悬赏委托', () => {
  it('委托名录由 BOUNTIES 现算，数量一致且字段齐全', () => {
    expect(COMMISSIONS.length).toBe(Object.keys(BOUNTIES).length)
    for (const c of COMMISSIONS) {
      expect(c.id.length).toBeGreaterThan(0)
      expect(c.title.length).toBeGreaterThan(0)
      expect(c.need).toBeGreaterThan(0)
      expect(c.level).toBeGreaterThan(0)
      expect(c.wuzhu).toBeGreaterThan(0)
    }
  })

  it('commissionOf 按 id 取委托，未知 / 原型链键给 null', () => {
    for (const c of COMMISSIONS) expect(commissionOf(c.id)).toEqual(c)
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(commissionOf(bad)).toBeNull()
      expect(commissionYield(bad)).toBe(0)
      expect(commissionLine(bad)).toBe('')
      expect(difficultyOf(bad)).toBe('')
    }
  })

  it('commissionsForLevel 只列等级够的，坏等级退到 1 级', () => {
    const low = commissionsForLevel(1)
    expect(low.length).toBeGreaterThan(0)
    for (const c of low) expect(c.level).toBeLessThanOrEqual(1)
    for (const bad of [NaN, -1, 1.5, Infinity, 'x'] as any[]) {
      expect(commissionsForLevel(bad)).toEqual(low)
    }
    expect(commissionsForLevel(100).length).toBe(COMMISSIONS.length)
  })

  it('commissionYield 是每个目标单位的赏钱（精确分数）', () => {
    for (const c of COMMISSIONS) {
      expect(commissionYield(c.id)).toBeCloseTo(c.wuzhu / c.need, 6)
    }
  })

  it('difficultyOf 按委托等级分四档', () => {
    for (const c of COMMISSIONS) {
      expect(difficultyOf(c.id).length).toBeGreaterThan(0)
    }
  })

  it('commissionLine 含标题与报酬', () => {
    const c = COMMISSIONS[0]
    const line = commissionLine(c.id)
    expect(line).toContain(c.title)
    expect(line).toContain(String(c.wuzhu))
  })
})
