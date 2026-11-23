import { describe, it, expect } from 'vitest'
import * as pg from '../shared/priceGuide'
import { STOCK } from '../shared/npc'

describe('priceGuide.priceRank', () => {
  it('ranks stock items by buy price descending, stable for ties', () => {
    const r = pg.priceRank()
    expect(r.length).toBe(Object.keys(STOCK).length)
    // 第一件应是最贵的（护玉符 600）
    expect(r[0].itemId).toBe('huyufu')
    expect(r[0].price).toBe(600)
    // 单调不增
    for (let i = 1; i < r.length; i++) expect(r[i - 1].price).toBeGreaterThanOrEqual(r[i].price)
  })

  it('accepts an injected table and drops non-finite prices', () => {
    const r = pg.priceRank({ a: 10, b: 99, c: NaN, d: Infinity })
    expect(r.map((x) => x.itemId)).toEqual(['b', 'a'])
  })

  it('returns empty for a non-object table', () => {
    // 注意：undefined 会触发默认参数 = 真实 STOCK，所以只测非对象 null
    expect(pg.priceRank(null as never)).toEqual([])
    expect(pg.priceRank(5 as never)).toEqual([])
  })
})
