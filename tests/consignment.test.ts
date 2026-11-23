import { describe, it, expect } from 'vitest'
import {
  CONSIGNMENT_COMMISSION_BPS, CONSIGNMENT_MIN_DURATION_MIN, CONSIGNMENT_MAX_DURATION_MIN,
  commission, consignmentPayout, isListable, consignmentDeposit, consignmentExpiry,
} from '../shared/consignment'

describe('consignment — 寄售行', () => {
  it('takes an 8% commission and returns the rest to the seller', () => {
    expect(CONSIGNMENT_COMMISSION_BPS).toBe(800)
    expect(commission(1000)).toBe(80)
    expect(consignmentPayout(1000)).toBe(920)
    expect(commission(101)).toBe(8)
    expect(consignmentPayout(101)).toBe(93)
    expect(commission(50)).toBe(4)
    expect(consignmentPayout(50)).toBe(46)
    for (const price of [0, 1, 99, 101, 500, 1000, 12345]) {
      expect(commission(price) + consignmentPayout(price)).toBe(price)
    }
  })

  it('computes exact 8% commission even for large safe-integer prices', () => {
    // 评审抓到的真 bug：用 /12.5 会在大额上把商四舍五入到整数，多收卖家 1 五铢
    const big = 7036874417766412
    expect(commission(big)).toBe(562949953421312)
    expect(consignmentPayout(big)).toBe(big - 562949953421312)
    expect(commission(big) + consignmentPayout(big)).toBe(big)
  })

  it('rejects invalid prices instead of creating negative commission or payout', () => {
    for (const bad of [-1, NaN, Infinity, 1.5, 1e30]) {
      expect(commission(bad as never)).toBe(0)
      expect(consignmentPayout(bad as never)).toBe(0)
    }
  })

  it('allows real tradable items but not currency, unknown ids or prototype keys', () => {
    expect(isListable('diaopi')).toBe(true)
    expect(isListable('jinchuangyao')).toBe(true)
    expect(isListable('tiejian')).toBe(true)
    expect(isListable('wuzhu')).toBe(false)
    expect(isListable('not_a_real_item' as never)).toBe(false)
    expect(isListable('__proto__' as never)).toBe(false)
    expect(isListable(undefined as never)).toBe(false)
  })

  it('charges a deposit based on slots and clamped duration', () => {
    expect(consignmentDeposit(1, 30)).toBe(12) // 10 + 2 + 0
    expect(consignmentDeposit(2, 60)).toBe(18) // 10 + 4 + 4
    expect(consignmentDeposit(99, 9999)).toBe(82) // 夹到 12 格 / 720 分
    expect(consignmentDeposit(NaN, -5)).toBe(12)
    expect(CONSIGNMENT_MIN_DURATION_MIN).toBe(30)
    expect(CONSIGNMENT_MAX_DURATION_MIN).toBe(720)
  })

  it('computes expiry from listing time and clamped duration, guarding overflow', () => {
    expect(consignmentExpiry(1000000, 30)).toBe(1000000 + 30 * 60000)
    expect(consignmentExpiry(1000000, 60)).toBe(1000000 + 60 * 60000)
    expect(consignmentExpiry(1000000, 9999)).toBe(1000000 + 720 * 60000)
    expect(consignmentExpiry(NaN, 30)).toBe(0)
    expect(consignmentExpiry(1000000, NaN)).toBe(1000000 + 30 * 60000)
    expect(consignmentExpiry(Number.MAX_SAFE_INTEGER, 720)).toBe(Number.MAX_SAFE_INTEGER)
  })
})
