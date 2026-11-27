import { describe, it, expect } from 'vitest'
import { STOCK } from '../shared/npc'
import {
  BLACK_MARKET, blackPrice, premiumOf, blackLine, blackItems, blackPremiumRate,
} from '../shared/jianghu/blackMarket'

describe('黑市行情', () => {
  it('黑市条目来自有售价的物品，溢价为正', () => {
    for (const item of Object.keys(BLACK_MARKET)) {
      expect(Object.prototype.hasOwnProperty.call(STOCK, item)).toBe(true)
      expect(BLACK_MARKET[item]).toBeGreaterThan(0)
    }
    expect(Object.keys(BLACK_MARKET).length).toBeGreaterThan(0)
  })

  it('blackPrice 按件数计价，坏输入给 0', () => {
    const item = Object.keys(BLACK_MARKET)[0]
    expect(blackPrice(item, 2)).toBe(BLACK_MARKET[item] * 2)
    expect(blackPrice(item, NaN)).toBe(0)
    expect(blackPrice(item, -1)).toBe(0)
    expect(blackPrice(item, 1.5)).toBe(0)
    expect(blackPrice('nope', 2)).toBe(0)
    expect(blackPrice('toString', 2)).toBe(0)
  })

  it('premiumOf 是黑市价减官价，恒为正', () => {
    for (const item of Object.keys(BLACK_MARKET)) {
      expect(premiumOf(item)).toBeGreaterThan(0)
    }
    expect(premiumOf('nope')).toBe(0)
  })

  it('blackPremiumRate 是整数百分比', () => {
    for (const item of Object.keys(BLACK_MARKET)) {
      expect(Number.isInteger(blackPremiumRate(item))).toBe(true)
    }
    expect(blackPremiumRate('nope')).toBe(0)
  })

  it('blackItems / blackLine 守门', () => {
    const list = blackItems()
    expect(list.length).toBe(Object.keys(BLACK_MARKET).length)
    list.push('污染')
    expect(blackItems()).not.toContain('污染')
    expect(blackLine(Object.keys(BLACK_MARKET)[0]).length).toBeGreaterThan(0)
    expect(blackLine('nope')).toBe('')
  })
})
