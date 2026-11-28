import { describe, it, expect } from 'vitest'
import { COMMISSIONS } from '../shared/jianghu/bountyCommission'
import {
  ESCORTS, escortOf, escortRisk, escortedReward, escortLine, escortTargets,
} from '../shared/jianghu/bountyEscort'

describe('护送委托', () => {
  it('护送条目由委托现算，数量一致', () => {
    expect(ESCORTS.length).toBe(COMMISSIONS.length)
    for (const e of ESCORTS) {
      expect(e.id.length).toBeGreaterThan(0)
      expect(e.risk).toBeGreaterThan(0)
      expect(e.pay).toBeGreaterThan(0)
    }
  })

  it('escortOf 按 id 取副本，未知给 null', () => {
    const e = ESCORTS[0]
    const got = escortOf(e.id)!
    expect(got).toEqual(e)
    got.pay = -999
    expect(escortOf(e.id)!.pay).not.toBe(-999)
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(escortOf(bad)).toBeNull()
      expect(escortRisk(bad)).toBe(0)
      expect(escortedReward(bad, 1)).toBe(0)
      expect(escortLine(bad)).toBe('')
    }
  })

  it('escortRisk 与条目一致，escortTargets 列全部 id', () => {
    for (const e of ESCORTS) {
      expect(escortRisk(e.id)).toBe(e.risk)
      expect(escortTargets()).toContain(e.id)
    }
  })

  it('escortedReward 按护送次数结算，坏次数退 0', () => {
    const e = ESCORTS[0]
    expect(escortedReward(e.id, 2)).toBe(e.pay * 2)
    for (const bad of [NaN, -1, Infinity, 1.5, 'x'] as any[]) {
      expect(escortedReward(e.id, bad)).toBe(0)
    }
  })

  it('escortLine 含 id 与报酬', () => {
    const e = ESCORTS[0]
    expect(escortLine(e.id)).toContain(e.id)
    expect(escortLine(e.id)).toContain(String(e.pay))
  })
})
