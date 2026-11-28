import { describe, it, expect } from 'vitest'
import { MOBS } from '../shared/mobs'
import {
  CONTRACTS, contractOf, contractRisk, contractPay, contractLine, contractTargets,
} from '../shared/jianghu/assassinContract'

describe('刺杀委托', () => {
  it('委托目标都是真实怪物类型', () => {
    const types = Object.keys(MOBS)
    expect(CONTRACTS.length).toBeGreaterThan(0)
    for (const c of CONTRACTS) {
      expect(types).toContain(c.target)
      expect(c.risk).toBeGreaterThan(0)
      expect(c.pay).toBeGreaterThan(0)
    }
  })

  it('contractOf 按 id 取副本，未知给 null', () => {
    const c = CONTRACTS[0]
    const got = contractOf(c.id)!
    expect(got).toEqual(c)
    got.pay = -1
    expect(contractOf(c.id)!.pay).not.toBe(-1)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(contractOf(bad)).toBeNull()
      expect(contractRisk(bad)).toBe(0)
      expect(contractPay(bad)).toBe(0)
      expect(contractLine(bad)).toBe('')
    }
  })

  it('contractTargets 列全部目标类型', () => {
    expect(contractTargets()).toContain(CONTRACTS[0].target)
    expect(contractTargets().length).toBe(CONTRACTS.length)
  })

  it('contractRisk / contractPay 与条目一致', () => {
    for (const c of CONTRACTS) {
      expect(contractRisk(c.id)).toBe(c.risk)
      expect(contractPay(c.id)).toBe(c.pay)
    }
  })

  it('contractLine 含目标名', () => {
    const c = CONTRACTS[0]
    expect(contractLine(c.id)).toContain(MOBS[c.target as keyof typeof MOBS].name)
  })
})
