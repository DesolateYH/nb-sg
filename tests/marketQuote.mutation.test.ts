import { describe, it, expect } from 'vitest'
import { marketQuote, priceTrend } from '../shared/marketQuote'
import type { MarketSample } from '../shared/marketQuote'
import type { ItemId } from '../shared/types'

const S = (itemId: string, price: number, count: number, at: number): MarketSample =>
  ({ itemId, price, count, at } as MarketSample)
const ID = 'jinchuangyao' as ItemId

describe('marketQuote 变异硬化：守卫、窗口与边界', () => {
  it('未知物品即使样本里带同名 id 也返回 null', () => {
    const ghost = 'no_such_item' as unknown as ItemId
    expect(marketQuote(ghost, [S('no_such_item', 10, 1, 1000)], 2000)).toBeNull()
  })

  it('非整数的当前时刻返回 null（不因 typeof 通过而放行）', () => {
    expect(marketQuote(ID, [S('jinchuangyao', 30, 1, 1000)], 1000.5)).toBeNull()
  })

  it('窗口为 0 时只计当前时刻的成交', () => {
    const q = marketQuote(ID, [S('jinchuangyao', 30, 1, 5000), S('jinchuangyao', 99, 1, 4999)], 5000, 0)
    expect(q?.deals).toBe(1)
    expect(q?.last).toBe(30)
  })

  it('自定义窗口生效：窗外的旧成交被剔除', () => {
    const samples = [S('jinchuangyao', 10, 1, 1000), S('jinchuangyao', 20, 1, 4000)]
    const q = marketQuote(ID, samples, 5000, 2000)
    expect(q?.deals).toBe(1)
    expect(q?.low).toBe(20)
  })

  it('非法窗口（负数、非整数）回落默认 24 小时窗口', () => {
    const samples = [S('jinchuangyao', 10, 1, 1000)]
    expect(marketQuote(ID, samples, 2000, -5)?.deals).toBe(1)
    expect(marketQuote(ID, samples, 2000, 1.5)?.deals).toBe(1)
  })

  it('数组里的 null 样本被跳过而不是抛错', () => {
    const samples = [null, S('jinchuangyao', 30, 1, 1000)] as unknown as MarketSample[]
    expect(marketQuote(ID, samples, 2000)?.last).toBe(30)
  })

  it('价格恰为 1 的成交有效，计入均价与低价', () => {
    const q = marketQuote(ID, [S('jinchuangyao', 1, 1, 1000)], 2000)
    expect(q).not.toBeNull()
    expect(q?.low).toBe(1)
  })

  it('恰好等于当前时刻的成交计入（不是未来）', () => {
    expect(marketQuote(ID, [S('jinchuangyao', 30, 1, 2000)], 2000)).not.toBeNull()
  })

  it('同一毫秒多笔成交时取数组中靠后的那笔作为最近成交价', () => {
    const q = marketQuote(ID, [S('jinchuangyao', 30, 1, 1000), S('jinchuangyao', 40, 1, 1000)], 2000)
    expect(q?.last).toBe(40)
  })

  it('超出安全整数的价格不被当作涨跌，按持平处理', () => {
    expect(priceTrend(1e300, 5)).toBe('flat')
    expect(priceTrend(5, 1e300)).toBe('flat')
  })
})
