import { describe, it, expect } from 'vitest'
import {
  ANTI_SNIPE_WINDOW_MS, ANTI_SNIPE_EXTEND_MS,
  bidIncrement, minNextBid, isValidBid, isBuyout, extendOnLateBid,
} from '../shared/auctionTrade'

describe('auctionTrade — 拍卖行出价规则', () => {
  it('uses a demo-created bid-increment ladder', () => {
    expect(bidIncrement(0)).toBe(5)
    expect(bidIncrement(99)).toBe(5)
    expect(bidIncrement(100)).toBe(10)
    expect(bidIncrement(499)).toBe(10)
    expect(bidIncrement(500)).toBe(25)
    expect(bidIncrement(1999)).toBe(25)
    expect(bidIncrement(2000)).toBe(50)
    expect(bidIncrement(-1)).toBe(0)
    expect(bidIncrement(NaN)).toBe(0)
  })

  it('lets the first bid match the start price, then requires the ladder increment', () => {
    expect(minNextBid(0, 100)).toBe(100) // 无人出价
    expect(minNextBid(100, 100)).toBe(110)
    expect(minNextBid(500, 100)).toBe(525)
    expect(minNextBid(2000, 100)).toBe(2050)
    // 起拍价非法时退到 1
    expect(minNextBid(0, NaN)).toBe(1)
    expect(minNextBid(-5, 100)).toBe(100)
  })

  it('accepts only bids at or above the minimum next bid', () => {
    expect(isValidBid(100, 110, 100)).toBe(true)
    expect(isValidBid(100, 109, 100)).toBe(false)
    expect(isValidBid(100, 200, 100)).toBe(true)
    expect(isValidBid(0, 100, 100)).toBe(true)
    expect(isValidBid(0, 99, 100)).toBe(false)
    expect(isValidBid(100, NaN, 100)).toBe(false)
    expect(isValidBid(100, 110.5, 100)).toBe(false)
  })

  it('detects a buyout at or above the buy-now price', () => {
    expect(isBuyout(1000, 1000)).toBe(true)
    expect(isBuyout(1200, 1000)).toBe(true)
    expect(isBuyout(999, 1000)).toBe(false)
    expect(isBuyout(NaN, 1000)).toBe(false)
    expect(isBuyout(1000, 0)).toBe(false)
  })

  it('extends the deadline by 60s when a bid lands in the last 30s (anti-sniping)', () => {
    expect(ANTI_SNIPE_WINDOW_MS).toBe(30000)
    expect(ANTI_SNIPE_EXTEND_MS).toBe(60000)
    const end = 100000
    expect(extendOnLateBid(end, 99999)).toBe(160000) // 1s before close
    expect(extendOnLateBid(end, 70000)).toBe(160000) // exactly 30s before
    expect(extendOnLateBid(end, 69999)).toBe(100000) // 30s+1ms before
    expect(extendOnLateBid(end, 100000)).toBe(100000) // at close, too late
    expect(extendOnLateBid(end, 100001)).toBe(100000) // after close
  })
})
