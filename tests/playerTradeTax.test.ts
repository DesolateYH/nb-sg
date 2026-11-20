import { describe, it, expect } from 'vitest'
import {
  TRADE_TAX_EXEMPT,
  TRADE_TAX_RATE_BPS,
  tradeTax,
} from '../shared/playerTradeTax'

describe('playerTradeTax.tradeTax', () => {
  it('taxes only the amount above the exempt threshold at 5%, flooring the tax', () => {
    // demo 自创数值：免税 100，超出部分 5%。120 → 基数 20 → 税 1 → 实收 119
    expect(tradeTax(120)).toEqual({
      gross: 120, exempt: 100, taxable: 20, rateBps: 500, tax: 1, net: 119,
    })
    // 1000 → 基数 900 → 税 45 → 实收 955
    expect(tradeTax(1000)).toEqual({
      gross: 1000, exempt: 100, taxable: 900, rateBps: 500, tax: 45, net: 955,
    })
    expect(TRADE_TAX_EXEMPT).toBe(100)
    expect(TRADE_TAX_RATE_BPS).toBe(500)
  })

  it('charges no tax on trades at or below the exempt threshold', () => {
    for (const amount of [0, 1, 50, 99, 100]) {
      const r = tradeTax(amount)
      expect(r.tax).toBe(0)
      expect(r.net).toBe(amount)
    }
    // 101 → 基数 1 → 1/20 = 0.05 向下取整 0
    expect(tradeTax(101).tax).toBe(0)
  })

  it('treats negative, NaN, Infinity, fractional and unsafe amounts as zero', () => {
    for (const bad of [-1, -100, NaN, Infinity, -Infinity, 100.5, 1e30, undefined, null, '120']) {
      const r = tradeTax(bad as never)
      expect(r).toEqual({ gross: 0, exempt: 100, taxable: 0, rateBps: 500, tax: 0, net: 0 })
    }
  })

  it('never overcharges: tax <= 5% of gross and net + tax === gross', () => {
    for (const amount of [0, 100, 101, 137, 500, 999, 12345, 9007199254740991]) {
      const r = tradeTax(amount)
      expect(r.tax).toBeLessThanOrEqual(Math.floor((amount - 100 > 0 ? amount - 100 : 0) / 20))
      expect(r.net + r.tax).toBe(r.gross)
      expect(Number.isSafeInteger(r.tax)).toBe(true)
    }
  })
})
