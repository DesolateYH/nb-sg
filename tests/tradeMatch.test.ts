import { describe, it, expect } from 'vitest'
import { searchListings, type Listing, type TradeQuery } from '../shared/tradeMatch'

const L = (
  id: string, itemId: string, price: number, count: number, sellerId: string, createdAt: number,
): Listing => ({ id, itemId, price, count, sellerId, createdAt } as Listing)

const listings: Listing[] = [
  L('c', 'diaopi', 50, 2, 'bob', 300),
  L('a', 'diaopi', 40, 1, 'alice', 100),
  L('b', 'diaopi', 40, 3, 'bob', 200),
  L('d', 'jinchuangyao', 30, 5, 'alice', 400),
]

describe('tradeMatch — 摊位/拍卖行搜索匹配', () => {
  it('filters by item id and seller id', () => {
    expect(searchListings(listings, { itemId: 'diaopi' }).map((x) => x.id)).toEqual(['a', 'b', 'c'])
    expect(searchListings(listings, { sellerId: 'bob' }).map((x) => x.id)).toEqual(['b', 'c'])
    expect(searchListings(listings, { itemId: 'jinchuangyao', sellerId: 'alice' }).map((x) => x.id)).toEqual(['d'])
  })

  it('filters by an inclusive price range', () => {
    const q: TradeQuery = { minPrice: 40, maxPrice: 50 }
    expect(searchListings(listings, q).map((x) => x.id)).toEqual(['a', 'b', 'c'])
    expect(searchListings(listings, { minPrice: 41 }).map((x) => x.id)).toEqual(['c'])
    expect(searchListings(listings, { maxPrice: 39 }).map((x) => x.id)).toEqual(['d'])
  })

  it('sorts by price with deterministic ties, or by newest, and applies limit last', () => {
    expect(searchListings(listings, {}).map((x) => x.id)).toEqual(['d', 'a', 'b', 'c'])
    expect(searchListings(listings, { sort: 'price-desc' }).map((x) => x.id)).toEqual(['c', 'b', 'a', 'd'])
    expect(searchListings(listings, { sort: 'newest' }).map((x) => x.id)).toEqual(['d', 'c', 'b', 'a'])
    expect(searchListings(listings, { limit: 2 }).map((x) => x.id)).toEqual(['d', 'a'])
    expect(searchListings(listings, { sort: 'newest', limit: 1 }).map((x) => x.id)).toEqual(['d'])
  })

  it('breaks price ties by earliest creation then id', () => {
    const tied = [
      L('z', 'diaopi', 50, 1, 'x', 100),
      L('a', 'diaopi', 50, 1, 'x', 100),
      L('m', 'diaopi', 50, 1, 'x', 90),
    ]
    expect(searchListings(tied, {}).map((x) => x.id)).toEqual(['m', 'a', 'z'])
  })

  it('drops malformed listings and ignores malformed query fields', () => {
    const dirty = [
      ...listings,
      L('bad-price', 'diaopi', NaN, 1, 'x', 1),
      L('bad-count', 'diaopi', 10, -2, 'x', 1),
      L('bad-item', 'not_real', 10, 1, 'x', 1),
      L('bad-id', '__proto__', 10, 1, 'x', 1),
      null,
    ] as Listing[]
    expect(searchListings(dirty, {}).map((x) => x.id)).toEqual(['d', 'a', 'b', 'c'])
    expect(searchListings(listings, { minPrice: NaN, maxPrice: Infinity, limit: -1 }).map((x) => x.id))
      .toEqual(['d', 'a', 'b', 'c'])
  })

  it('returns a fresh array and never mutates the input', () => {
    const copy = [...listings]
    const out = searchListings(listings, { sort: 'price-desc' })
    expect(out).not.toBe(listings)
    expect(listings).toEqual(copy)
  })
})
