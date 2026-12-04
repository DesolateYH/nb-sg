import { describe, expect, it } from 'vitest'
import {
  DAY_MS, LEDGER_REASONS, WEEK_MS, dailyNet, incomeShare, validEntry, weekDeltaText,
  weekOf, weeklyLedger, weeklyLedgerBreakdown, type LedgerEntry, type WeeklyTotals,
} from '../shared/weeklyLedger'

const E = (at: number, amount: number, reason: LedgerEntry['reason']): LedgerEntry =>
  ({ at, amount, reason })

describe('周账本变异硬化（weeklyLedger）', () => {
  it('周号按向下取整划分：第 0 周末尾一毫秒仍是 0 周，下一毫秒换周', () => {
    expect(weekOf(0)).toBe(0)
    expect(weekOf(WEEK_MS - 1)).toBe(0)
    expect(weekOf(WEEK_MS)).toBe(1)
    expect(weekOf(1.5)).toBeNull()
  })

  it('账目金额必须严格为正：0 不合法，时刻为负不合法', () => {
    expect(validEntry(E(0, 0, 'bounty'))).toBe(false)
    expect(validEntry(E(0, 1.5, 'bounty'))).toBe(false)
    expect(validEntry(E(-1, 5, 'bounty'))).toBe(false)
    expect(validEntry(E(0, 5, 'nope' as LedgerEntry['reason']))).toBe(false)
    expect(validEntry(E(0, 5, 'bounty'))).toBe(true)
    expect(validEntry(null)).toBe(false)
  })

  it('八种原因的方向与名字被钉住（收入 +1 / 支出 -1）', () => {
    expect(LEDGER_REASONS.shop_sell).toEqual({ label: '卖给货郎', dir: 1 })
    expect(LEDGER_REASONS.shop_buy).toEqual({ label: '向货郎买', dir: -1 })
    expect(LEDGER_REASONS.stall_sale).toEqual({ label: '摆摊成交', dir: 1 })
    expect(LEDGER_REASONS.stall_fee).toEqual({ label: '摊位费', dir: -1 })
    expect(LEDGER_REASONS.consign_payout).toEqual({ label: '寄售到账', dir: 1 })
    expect(LEDGER_REASONS.trade_tax).toEqual({ label: '交易税', dir: -1 })
    expect(LEDGER_REASONS.bounty).toEqual({ label: '悬赏奖励', dir: 1 })
    expect(LEDGER_REASONS.mob_drop).toEqual({ label: '怪物掉落', dir: 1 })
  })

  it('周汇总只计目标周的账目，笔数与净额逐项对得上', () => {
    const entries = [E(0, 10, 'bounty'), E(WEEK_MS, 99, 'bounty'), E(5, 4, 'trade_tax')]
    const t = weeklyLedger(entries, 0) as WeeklyTotals
    expect(t).toEqual({ week: 0, income: 10, expense: 4, net: 6, count: 2 })
  })

  it('合计超出安全整数时收入夹到上限，净额随之按夹后的值算', () => {
    const max = Number.MAX_SAFE_INTEGER
    const t = weeklyLedger([E(0, max, 'bounty'), E(1, max, 'bounty')], 0) as WeeklyTotals
    expect(t.income).toBe(max)
    expect(t.net).toBe(max)
    expect(t.count).toBe(2)
  })

  it('细分表：金额为 0 的原因不出现；支出原因的金额也按正数列出', () => {
    const rows = weeklyLedgerBreakdown([E(0, 7, 'trade_tax')], 0)!
    expect(rows).toEqual([{ reason: 'trade_tax', label: '交易税', dir: -1, amount: 7 }])
  })

  it('占比只算收入行：金额为 0、非安全整数、支出行都不进入分母', () => {
    const shares = incomeShare([
      { reason: 'bounty', label: '悬赏奖励', dir: 1, amount: 0 },
      { reason: 'mob_drop', label: '怪物掉落', dir: 1, amount: 10 },
      { reason: 'trade_tax', label: '交易税', dir: -1, amount: 50 },
      { reason: 'shop_sell', label: '卖给货郎', dir: 1, amount: 1.5 },
      { reason: 'stall_sale', label: '摆摊成交', dir: 0 as never, amount: 40 },
    ])
    expect(shares).toEqual([{ reason: 'mob_drop', label: '怪物掉落', percent: 100 }])
  })

  it('上周无账时的净额措辞：净进账与净出账分开（0 算净进账）', () => {
    const cur: WeeklyTotals = { week: 1, income: 0, expense: 0, net: 0, count: 0 }
    expect(weekDeltaText(null, cur)).toBe('本周净进账 0 五铢')
  })

  it('每日净额按整天分桶：一天最后一毫秒仍在当天，并区分收入与支出的符号', () => {
    const start = 2 * WEEK_MS
    const days = dailyNet([E(start + DAY_MS - 1, 5, 'bounty'), E(start + DAY_MS, 3, 'trade_tax')], 2)!
    expect(days[0]).toBe(5)
    expect(days[1]).toBe(-3)
    expect(days).toHaveLength(7)
  })

  it('账本不是数组时七天全为 0，而不是抛错', () => {
    expect(dailyNet(null as unknown as LedgerEntry[], 0)).toEqual([0, 0, 0, 0, 0, 0, 0])
  })

  it('原型链上的键不是原因：toString、constructor 一律无效', () => {
    expect(validEntry(E(0, 5, 'toString' as LedgerEntry['reason']))).toBe(false)
    expect(validEntry(E(0, 5, 'constructor' as LedgerEntry['reason']))).toBe(false)
  })
})
