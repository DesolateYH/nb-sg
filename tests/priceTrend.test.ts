import { describe, expect, it } from 'vitest'
import { MARKET_WINDOW_MS } from '../shared/marketQuote'
import {
  trendChangePct,
  trendDirection,
  trendReading,
  trendSentence,
  volatilityTier,
} from '../shared/priceTrend'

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

describe('trendChangePct 涨跌幅，整数百分比，半数向远离零取整', () => {
  it('常规涨跌', () => {
    expect(trendChangePct(36, 40)).toBe(11) // 11.1
    expect(trendChangePct(40, 36)).toBe(-10)
    expect(trendChangePct(100, 105)).toBe(5)
  })

  it('恰好半格的小数向远离零取整：0.5 进到 1，-0.5 退到 -1', () => {
    expect(trendChangePct(1000, 1005)).toBe(1)
    expect(trendChangePct(1000, 995)).toBe(-1)
  })

  it('原价非正整数或价格非法返回 null（不除零）', () => {
    expect(trendChangePct(0, 40)).toBeNull()
    expect(trendChangePct(36, 0)).toBeNull()
    expect(trendChangePct(36.5, 40)).toBeNull()
    expect(trendChangePct(NaN, 40)).toBeNull()
  })

  it('持平为 0，且不产生 -0', () => {
    expect(Object.is(trendChangePct(36, 36), 0)).toBe(true)
  })
})

describe('trendDirection 持平带：|涨跌幅| 小于 5% 算持平', () => {
  it('带内为持平，带的边界（正好 5%）算有动', () => {
    expect(trendDirection(0)).toBe('flat')
    expect(trendDirection(4)).toBe('flat')
    expect(trendDirection(-4)).toBe('flat')
    expect(trendDirection(5)).toBe('up')
    expect(trendDirection(-5)).toBe('down')
  })

  it('涨跌幅无效（null、NaN、小数）返回 null', () => {
    expect(trendDirection(null)).toBeNull()
    expect(trendDirection(NaN)).toBeNull()
    expect(trendDirection(2.5)).toBeNull()
  })
})

describe('trendSentence 一句走势读数', () => {
  it('涨、跌各说一种，写清首价与现价', () => {
    expect(trendSentence({ first: 36, last: 40, count: 2 }))
      .toBe('近 24 小时成交价由 36 涨到 40，涨 11%')
    expect(trendSentence({ first: 40, last: 36, count: 2 }))
      .toBe('近 24 小时成交价由 40 跌到 36，跌 10%')
  })

  it('持平带内说持平，并给出现价', () => {
    expect(trendSentence({ first: 100, last: 102, count: 3 }))
      .toBe('近 24 小时成交价大致持平，约 102 五铢')
  })

  it('没有读数（null）或涨跌幅算不出时返回空串', () => {
    expect(trendSentence(null)).toBe('')
    expect(trendSentence({ first: 0, last: 40, count: 2 })).toBe('')
  })
})

describe('volatilityTier 行情稳定度，按价差百分比分三档', () => {
  it('0 到 10 为稳定，11 到 30 为波动，超过 30 为剧烈', () => {
    expect(volatilityTier(0)).toBe('稳定')
    expect(volatilityTier(10)).toBe('稳定')
    expect(volatilityTier(11)).toBe('波动')
    expect(volatilityTier(30)).toBe('波动')
    expect(volatilityTier(31)).toBe('剧烈')
  })

  it('负数、小数、非有限返回 null', () => {
    expect(volatilityTier(-1)).toBeNull()
    expect(volatilityTier(2.5)).toBeNull()
    expect(volatilityTier(NaN)).toBeNull()
    expect(volatilityTier(Infinity)).toBeNull()
  })
})
