import { describe, expect, it } from 'vitest'
import { searchListings, type Listing } from '../shared/tradeMatch'

const L = (
  id: string, itemId: string, price: number, count: number, sellerId: string, createdAt: number,
): Listing => ({ id, itemId, price, count, sellerId, createdAt } as Listing)

const ids = (xs: Listing[]): string[] => xs.map((x) => x.id)
const OK = L('ok', 'diaopi', 10, 1, 'x', 5)

describe('摊位搜索变异硬化（tradeMatch）', () => {
  it('价格 0、价格小数、数量 0、时间戳为负的挂单被丢弃', () => {
    const dirty = [
      OK,
      L('p0', 'diaopi', 0, 1, 'x', 1),
      L('pf', 'diaopi', 2.5, 1, 'x', 1),
      L('c0', 'diaopi', 10, 0, 'x', 1),
      L('tneg', 'diaopi', 10, 1, 'x', -1),
    ]
    expect(ids(searchListings(dirty, {}))).toEqual(['ok'])
  })

  it('空 id / 空卖家 / null 挂单被丢弃', () => {
    const dirty = [
      OK,
      L('', 'diaopi', 10, 1, 'x', 1),
      L('ok2', 'diaopi', 10, 1, '', 1),
      null as unknown as Listing,
    ]
    expect(ids(searchListings(dirty, {}))).toEqual(['ok'])
  })

  it('非数组的挂单列表返回空，而不是抛错', () => {
    expect(searchListings(null as unknown as Listing[], {})).toEqual([])
  })

  it('null 查询按默认条件（价格升序）处理', () => {
    const list = [L('b', 'diaopi', 20, 1, 'x', 1), L('a', 'diaopi', 10, 1, 'x', 1)]
    expect(ids(searchListings(list, null))).toEqual(['a', 'b'])
  })

  it('最新排序：创建时间相同则价格升序，价格也相同则 id 升序', () => {
    const byPrice = [L('p1', 'diaopi', 30, 1, 'x', 500), L('p2', 'diaopi', 20, 1, 'x', 500)]
    expect(ids(searchListings(byPrice, { sort: 'newest' }))).toEqual(['p2', 'p1'])
    const byId = [L('y', 'diaopi', 20, 1, 'x', 500), L('x', 'diaopi', 20, 1, 'x', 500)]
    expect(ids(searchListings(byId, { sort: 'newest' }))).toEqual(['x', 'y'])
  })

  it('价格降序时，价格相同的挂单按创建时间降序、id 也降序', () => {
    const byTime = [L('n1', 'diaopi', 20, 1, 'x', 100), L('n2', 'diaopi', 20, 1, 'x', 300)]
    expect(ids(searchListings(byTime, { sort: 'price-desc' }))).toEqual(['n2', 'n1'])
    const byId = [L('q', 'diaopi', 20, 1, 'x', 100), L('r', 'diaopi', 20, 1, 'x', 100)]
    expect(ids(searchListings(byId, { sort: 'price-desc' }))).toEqual(['r', 'q'])
  })

  it('非法的物品 id / 卖家 id / 价格 / 数量查询字段被忽略，返回全部', () => {
    const all = ['d', 'a', 'b', 'c']
    expect(ids(searchListings(listings(), { itemId: 'not_real' as never }))).toEqual(all)
    expect(ids(searchListings(listings(), { sellerId: '' }))).toEqual(all)
    expect(ids(searchListings(listings(), { minPrice: 40.5 }))).toEqual(all)
    expect(ids(searchListings(listings(), { maxPrice: -1 }))).toEqual(all)
  })

  it('limit 为 0 时返回空数组（0 是合法上限）', () => {
    expect(searchListings(listings(), { limit: 0 })).toEqual([])
  })
})

function listings(): Listing[] {
  return [
    L('c', 'diaopi', 50, 2, 'bob', 300),
    L('a', 'diaopi', 40, 1, 'alice', 100),
    L('b', 'diaopi', 40, 3, 'bob', 200),
    L('d', 'jinchuangyao', 30, 5, 'alice', 400),
  ]
}
