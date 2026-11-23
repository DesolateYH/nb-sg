import { describe, it, expect } from 'vitest'
import { MARKET_WINDOW_MS, marketQuote, priceTrend } from '../shared/marketQuote'
import type { MarketSample } from '../shared/marketQuote'

const S = (itemId: string, price: number, count: number, at: number): MarketSample =>
  ({ itemId, price, count, at } as MarketSample)

describe('marketQuote — 玩家交易价格行情', () => {
  it('aggregates weighted average, last, low, high, volume and spread', () => {
    expect(MARKET_WINDOW_MS).toBe(86400000)
    const samples = [
      S('jinchuangyao', 30, 2, 1000),
      S('jinchuangyao', 50, 8, 2000),
    ]
    expect(marketQuote('jinchuangyao', samples, 3000)).toEqual({
      itemId: 'jinchuangyao',
      last: 50,
      avg: 46, // (30*2 + 50*8) / 10 = 46
      low: 30,
      high: 50,
      volume: 10,
      deals: 2,
      spreadPct: 43, // (50-30)/46 ≈ 43%
    })
  })

  it('uses the latest timestamp as last price regardless of array order', () => {
    const samples = [
      S('diaopi', 40, 1, 5000),
      S('diaopi', 60, 1, 9000),
      S('diaopi', 55, 1, 7000),
    ]
    expect(marketQuote('diaopi', samples, 10000)!.last).toBe(60)
  })

  it('filters stale, future, wrong-item and malformed samples, returning null when none remain', () => {
    const now = 100000
    const samples = [
      S('diaopi', 40, 1, now - MARKET_WINDOW_MS), // 窗口边界内
      S('diaopi', 999, 1, now - MARKET_WINDOW_MS - 1), // 过期
      S('diaopi', 999, 1, now + 1), // 未来
      S('jinchuangyao', 10, 1, now), // 其他物品
      S('diaopi', -5, 1, now), // 非法价
      S('diaopi', 40, 0, now), // 非法数量
      S('diaopi', NaN, 1, now), // NaN
    ]
    const q = marketQuote('diaopi', samples, now)
    expect(q).not.toBeNull()
    expect(q!.deals).toBe(1)
    expect(q!.last).toBe(40)
    expect(marketQuote('diaopi', [], now)).toBeNull()
    expect(marketQuote('not_a_real_item' as never, samples, now)).toBeNull()
    expect(marketQuote('__proto__' as never, samples, now)).toBeNull()
  })

  it('keeps the weighted average exact for large prices and counts', () => {
    const big = 9007199254740000
    const samples = [
      S('diaopi', big, 3, 1000),
      S('diaopi', big, 1, 2000),
    ]
    // 全部同价，均价必须等于原价；用 /12.5 这类浮点路径会在这里失真
    expect(marketQuote('diaopi', samples, 3000)!.avg).toBe(big)
  })

  it('rounds spread percent half-up even when floating point lands just below .5', () => {
    // 评审抓到的真 bug：(41/40)*100 在浮点里是 102.49999999999999，Math.round 给 102，应为 103
    const samples = [S('diaopi', 39, 40, 1000), S('diaopi', 80, 1, 2000)]
    const q = marketQuote('diaopi', samples, 3000)!
    expect(q.high - q.low).toBe(41)
    expect(q.avg).toBe(40)
    expect(q.spreadPct).toBe(103)
  })

  it('reports an up/down/flat trend from two last prices', () => {
    expect(priceTrend(60, 50)).toBe('up')
    expect(priceTrend(40, 50)).toBe('down')
    expect(priceTrend(50, 50)).toBe('flat')
  })
})
