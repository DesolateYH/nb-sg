import { describe, expect, it } from 'vitest'
import { trendChangePct, trendReading, trendSentence } from '../shared/priceTrend'
import type { PriceSample } from '../shared/priceTrend'

const S = (price: number, at: number) => ({ price, at }) as PriceSample

describe('priceTrend 变异硬化：窗口边界、同时刻取首末、价格下界与百分比分母', () => {
  it('窗口为 0 时只计当前时刻，不回落到默认 24 小时', () => {
    expect(trendReading([S(10, 4999), S(20, 5000)], 5000, 0)).toBeNull()
  })

  it('负数窗口回落默认 24 小时，而不是变成空窗口', () => {
    const r = trendReading([S(10, 4000), S(20, 5000)], 5000, -5)
    expect(r).toEqual({ first: 10, last: 20, count: 2 })
  })

  it('null 样本被跳过，不抛错', () => {
    const r = trendReading([null as unknown as PriceSample, S(10, 4000), S(20, 5000)], 5000)
    expect(r).toEqual({ first: 10, last: 20, count: 2 })
  })

  it('价格恰为 1 的样本有效', () => {
    expect(trendReading([S(1, 4000), S(1, 5000)], 5000)).toEqual({ first: 1, last: 1, count: 2 })
  })

  it('恰好位于窗口下界与当前时刻的样本都计入', () => {
    const r = trendReading([S(10, 4000), S(20, 5000)], 5000, 1000)
    expect(r).toEqual({ first: 10, last: 20, count: 2 })
  })

  it('同一时刻的多笔样本：首价取先出现的，末价取后出现的', () => {
    const r = trendReading([S(10, 4000), S(30, 4000), S(50, 5000), S(70, 5000)], 5000)
    expect(r).toEqual({ first: 10, last: 70, count: 4 })
  })

  it('百分比分母为 1 与末价为 1 的情形按正常除法计算', () => {
    expect(trendChangePct(1, 2)).toBe(100)
    expect(trendChangePct(10, 1)).toBe(-90)
  })

  it('涨跌幅不是安全整数时整句返回空串，不输出超大数字', () => {
    expect(trendSentence({ first: 1, last: Number.MAX_SAFE_INTEGER, count: 2 })).toBe('')
  })
})
