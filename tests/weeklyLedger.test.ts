import { describe, expect, it } from 'vitest'
import {
  LEDGER_REASONS,
  WEEK_MS,
  isLedgerReason,
  validEntry,
  weekOf,
} from '../shared/weeklyLedger'

describe('weekOf 按周归档五铢流水', () => {
  it('同一周内的时刻落在同一周号，跨周立刻换号', () => {
    expect(weekOf(0)).toBe(0)
    expect(weekOf(WEEK_MS - 1)).toBe(0)
    expect(weekOf(WEEK_MS)).toBe(1)
    expect(weekOf(3 * WEEK_MS + 5)).toBe(3)
  })

  it('非法时刻（负数、小数、非有限）返回 null，不伪造周号', () => {
    expect(weekOf(-1)).toBeNull()
    expect(weekOf(1.5)).toBeNull()
    expect(weekOf(NaN)).toBeNull()
    expect(weekOf(Infinity)).toBeNull()
    expect(weekOf('12' as unknown as number)).toBeNull()
  })
})

describe('流水原因表：每一种原因只有一个方向', () => {
  it('收入原因为正、支出原因为负', () => {
    expect(LEDGER_REASONS.shop_sell.dir).toBe(1)
    expect(LEDGER_REASONS.stall_sale.dir).toBe(1)
    expect(LEDGER_REASONS.consign_payout.dir).toBe(1)
    expect(LEDGER_REASONS.bounty.dir).toBe(1)
    expect(LEDGER_REASONS.mob_drop.dir).toBe(1)
    expect(LEDGER_REASONS.shop_buy.dir).toBe(-1)
    expect(LEDGER_REASONS.stall_fee.dir).toBe(-1)
    expect(LEDGER_REASONS.trade_tax.dir).toBe(-1)
  })

  it('isLedgerReason 只认表里的键，原型链键与非字符串一律否', () => {
    expect(isLedgerReason('shop_sell')).toBe(true)
    expect(isLedgerReason('constructor')).toBe(false)
    expect(isLedgerReason('__proto__')).toBe(false)
    expect(isLedgerReason('wuzhu')).toBe(false)
    expect(isLedgerReason(3)).toBe(false)
  })
})

describe('validEntry 守门：坏账目不进汇总', () => {
  const good = { at: WEEK_MS + 10, amount: 25, reason: 'mob_drop' }

  it('合法账目通过', () => {
    expect(validEntry(good)).toBe(true)
  })

  it('金额必须是正安全整数', () => {
    expect(validEntry({ ...good, amount: 0 })).toBe(false)
    expect(validEntry({ ...good, amount: -5 })).toBe(false)
    expect(validEntry({ ...good, amount: 2.5 })).toBe(false)
    expect(validEntry({ ...good, amount: NaN })).toBe(false)
    expect(validEntry({ ...good, amount: Number.MAX_SAFE_INTEGER + 1 })).toBe(false)
  })

  it('时刻非法、原因未知、对象为空都否', () => {
    expect(validEntry({ ...good, at: -1 })).toBe(false)
    expect(validEntry({ ...good, reason: 'unknown' as never })).toBe(false)
    expect(validEntry(null)).toBe(false)
    expect(validEntry(undefined)).toBe(false)
    expect(validEntry('x')).toBe(false)
  })
})
