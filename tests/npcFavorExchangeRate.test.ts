import { describe, it, expect } from 'vitest'
import {
  RATES, rateOf, exchange, rateLine, isExchangeable, rateItems,
} from '../shared/social/npcFavorExchangeRate'

describe('人情兑换', () => {
  it('兑换表非空，所需人情为正整数', () => {
    expect(Object.keys(RATES).length).toBeGreaterThan(0)
    for (const v of Object.values(RATES)) {
      expect(Number.isInteger(v)).toBe(true)
      expect(v).toBeGreaterThan(0)
    }
  })

  it('rateOf 按物品取，未知给 0', () => {
    const item = rateItems()[0]
    expect(rateOf(item)).toBe(RATES[item])
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(rateOf(bad)).toBe(0)
      expect(rateLine(bad)).toBe('')
      expect(isExchangeable(bad, 100)).toBe(false)
      expect(exchange(bad, 100)).toBe(0)
    }
  })

  it('exchange 人情够才能换，返回剩余', () => {
    const item = rateItems()[0]
    expect(exchange(item, RATES[item])).toBe(0)
    expect(exchange(item, RATES[item] + 5)).toBe(5)
    expect(exchange(item, RATES[item] - 1)).toBe(-1)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(exchange(item, bad)).toBe(0)
    }
  })

  it('isExchangeable 需人情够', () => {
    const item = rateItems()[0]
    expect(isExchangeable(item, RATES[item])).toBe(true)
    expect(isExchangeable(item, RATES[item] - 1)).toBe(false)
  })

  it('rateLine 含物品与所需人情', () => {
    const item = rateItems()[0]
    expect(rateLine(item)).toContain(item)
    expect(rateLine(item)).toContain(String(RATES[item]))
  })
})
