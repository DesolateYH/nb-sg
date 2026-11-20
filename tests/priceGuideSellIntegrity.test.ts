import { describe, it, expect } from 'vitest'
import * as pg from '../shared/priceGuide'

describe('priceGuide.sellIntegrity', () => {
  it('real price tables have no arbitrage (buyback < buy for every shared item)', () => {
    expect(pg.sellIntegrity()).toEqual([])
  })

  it('detects buyback >= buy on injected bad tables', () => {
    expect(pg.sellIntegrity({ bad: 10 }, { bad: 10 })).toEqual(['bad']) // 等值也能印钱
    expect(pg.sellIntegrity({ bad: 10 }, { bad: 20 })).toEqual(['bad']) // 回收更贵
    expect(pg.sellIntegrity({ ok: 10, bad: 10 }, { ok: 5, bad: 11 })).toEqual(['bad'])
  })

  it('skips items without a buyback price and non-finite prices', () => {
    expect(pg.sellIntegrity({ a: 10, b: 10 }, { a: 5 })).toEqual([]) // b 不收 → 跳过
    expect(pg.sellIntegrity({ a: NaN, b: 10 }, { a: 5, b: 20 })).toEqual(['b'])
    expect(pg.sellIntegrity({ a: 10 }, { a: Infinity })).toEqual([])
  })
})
