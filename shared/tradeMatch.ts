/**
 * 摊位/拍卖行挂单的搜索与排序（纯数据）。
 *
 * 纯函数，两端都能调；不进协议、不进存档。
 * ⚠ 排序口径与默认排序是 demo 自创，官方考据文档没有此类数据。
 */
import { ITEMS } from './items'
import type { ItemId } from './types'

export interface Listing {
  id: string
  sellerId: string
  itemId: ItemId
  price: number
  count: number
  createdAt: number
}

export type TradeSort = 'price-asc' | 'price-desc' | 'newest'

export interface TradeQuery {
  itemId?: ItemId
  sellerId?: string
  minPrice?: number
  maxPrice?: number
  sort?: TradeSort
  limit?: number
}

function isValidListing(l: Listing): boolean {
  if (!l || typeof l !== 'object') return false
  if (typeof l.id !== 'string' || l.id.length === 0) return false
  if (typeof l.sellerId !== 'string' || l.sellerId.length === 0) return false
  if (typeof l.itemId !== 'string' || !Object.prototype.hasOwnProperty.call(ITEMS, l.itemId)) return false
  if (!Number.isSafeInteger(l.price) || l.price < 1) return false
  if (!Number.isSafeInteger(l.count) || l.count < 1) return false
  if (!Number.isSafeInteger(l.createdAt) || l.createdAt < 0) return false
  return true
}

function compare(a: Listing, b: Listing, sort: TradeSort): number {
  // 用比较而不是相减，避免极端安全整数相减溢出成 Infinity
  if (sort === 'newest') {
    if (a.createdAt !== b.createdAt) return a.createdAt > b.createdAt ? -1 : 1
    if (a.price !== b.price) return a.price < b.price ? -1 : 1
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0
  }
  const dir = sort === 'price-desc' ? -1 : 1
  if (a.price !== b.price) return (a.price < b.price ? -1 : 1) * dir
  if (a.createdAt !== b.createdAt) return (a.createdAt < b.createdAt ? -1 : 1) * dir
  return (a.id < b.id ? -1 : a.id > b.id ? 1 : 0) * dir
}

/**
 * 按查询条件筛出挂单并排序；默认按价格升序。非法挂单被丢弃，非法查询字段被忽略。
 * 返回新数组，输入不被修改；limit 在排序之后生效。
 */
export function searchListings(listings: readonly Listing[], query: TradeQuery | null | undefined): Listing[] {
  const q = query && typeof query === 'object' ? query : {}
  const itemId = typeof q.itemId === 'string' && Object.prototype.hasOwnProperty.call(ITEMS, q.itemId)
    ? q.itemId
    : null
  const sellerId = typeof q.sellerId === 'string' && q.sellerId.length > 0 ? q.sellerId : null
  const minPrice = Number.isSafeInteger(q.minPrice) && (q.minPrice as number) >= 0 ? (q.minPrice as number) : null
  const maxPrice = Number.isSafeInteger(q.maxPrice) && (q.maxPrice as number) >= 0 ? (q.maxPrice as number) : null
  const sort: TradeSort = q.sort === 'price-desc' || q.sort === 'newest' || q.sort === 'price-asc'
    ? q.sort
    : 'price-asc'
  const limit = Number.isSafeInteger(q.limit) && (q.limit as number) >= 0 ? (q.limit as number) : null

  const out: Listing[] = []
  if (Array.isArray(listings)) {
    for (const l of listings) {
      if (!isValidListing(l)) continue
      if (itemId !== null && l.itemId !== itemId) continue
      if (sellerId !== null && l.sellerId !== sellerId) continue
      if (minPrice !== null && l.price < minPrice) continue
      if (maxPrice !== null && l.price > maxPrice) continue
      out.push(l)
    }
  }
  out.sort((a, b) => compare(a, b, sort))
  return limit === null ? out : out.slice(0, limit)
}
