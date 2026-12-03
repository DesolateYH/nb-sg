import { describe, expect, it } from 'vitest'
import { MARKET_WINDOW_MS } from '../shared/marketQuote'
import { trendReading } from '../shared/priceTrend'

const NOW = 10 * MARKET_WINDOW_MS

describe('trendReading 窗口内的首尾成交价', () => {
  it('取窗口内时间最早与最晚的成交价，窗口外与未来样本不计', () => {
    const r = trendReading([
      { at: NOW - MARKET_WINDOW_MS - 1, price: 5 }, // 窗口外，忽略
      { at: NOW - 100, price: 40 },
      { at: NOW - 5000, price: 36 },
      { at: NOW + 1, price: 99 }, // 未来，忽略
    ], NOW)
    expect(r).not.toBeNull()
    expect(r?.first).toBe(36)
    expect(r?.last).toBe(40)
    expect(r?.count).toBe(2)
  })

  it('有效样本少于两笔时返回 null（一笔无法判断走势）', () => {
    expect(trendReading([{ at: NOW - 10, price: 36 }], NOW)).toBeNull()
    expect(trendReading([], NOW)).toBeNull()
  })

  it('坏样本（非正价、小数价、非法时刻、非数组）被跳过', () => {
    expect(trendReading([
      { at: NOW - 10, price: 0 },
      { at: NOW - 20, price: 36.5 },
      { at: NOW - 30, price: 36 },
      { at: 1.5, price: 40 },
    ], NOW)).toBeNull()
    expect(trendReading(null as never, NOW)).toBeNull()
    expect(trendReading([], NaN)).toBeNull()
  })
})
