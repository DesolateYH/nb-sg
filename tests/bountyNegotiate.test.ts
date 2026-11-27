import { describe, it, expect } from 'vitest'
import {
  NEGOTIATE_TIERS, negotiatePay, negotiateLine, canNegotiate, negotiateRate,
} from '../shared/jianghu/bountyNegotiate'

describe('赏钱议价', () => {
  it('议价档含原价加成，门槛递增', () => {
    expect(NEGOTIATE_TIERS.length).toBeGreaterThanOrEqual(3)
    for (let i = 1; i < NEGOTIATE_TIERS.length; i++) {
      expect(NEGOTIATE_TIERS[i].minRep).toBeGreaterThan(NEGOTIATE_TIERS[i - 1].minRep)
    }
  })

  it('negotiatePay 随声望提高，坏值退原价', () => {
    expect(negotiatePay(100, 0)).toBe(100)
    expect(negotiatePay(100, 1000)).toBeGreaterThan(100)
    expect(negotiatePay(100, NaN)).toBe(100)
    expect(negotiatePay(NaN, 100)).toBe(0)
    expect(negotiatePay(100, Infinity)).toBe(100)
  })

  it('negotiateRate 是整数万分比或百分比', () => {
    expect(Number.isInteger(negotiateRate(0))).toBe(true)
    expect(negotiateRate(1000)).toBeGreaterThan(negotiateRate(0))
  })

  it('canNegotiate 只认有加成的档', () => {
    expect(canNegotiate(0)).toBe(false)
    expect(canNegotiate(1000)).toBe(true)
    expect(canNegotiate(NaN)).toBe(false)
  })

  it('negotiateLine 含加成信息', () => {
    expect(negotiateLine(100, 1000)).toContain(String(negotiatePay(100, 1000)))
    expect(negotiateLine(100, 0).length).toBeGreaterThan(0)
  })
})
