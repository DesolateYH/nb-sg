import { describe, expect, it } from 'vitest'
import { expenseShare } from '../shared/expenseShare'
import type { ReasonTotal } from '../shared/weeklyLedger'

const row = (reason: ReasonTotal['reason'], label: string, dir: 1 | -1, amount: number): ReasonTotal =>
  ({ reason, label, dir, amount })

describe('expenseShare 五铢用途（出账）占比', () => {
  it('输入不是数组时返回空数组', () => {
    expect(expenseShare(null as unknown as ReasonTotal[])).toEqual([])
    expect(expenseShare(undefined as unknown as ReasonTotal[])).toEqual([])
  })

  it('没有出账时返回空数组', () => {
    expect(expenseShare([])).toEqual([])
    expect(expenseShare([row('shop_sell', '卖给货郎', 1, 500)])).toEqual([])
  })

  it('只统计出账原因，进账不进占比', () => {
    const rows = [
      row('mob_drop', '怪物掉落', 1, 9000),
      row('shop_buy', '向货郎买', -1, 300),
      row('trade_tax', '交易税', -1, 100),
    ]
    expect(expenseShare(rows)).toEqual([
      { reason: 'shop_buy', label: '向货郎买', percent: 75 },
      { reason: 'trade_tax', label: '交易税', percent: 25 },
    ])
  })

  it('整数百分比合计恰为 100（最大余数法，同余数按输入顺序）', () => {
    const rows = [
      row('shop_buy', '向货郎买', -1, 1),
      row('stall_fee', '摊位费', -1, 1),
      row('trade_tax', '交易税', -1, 1),
    ]
    const out = expenseShare(rows)
    expect(out.map((s) => s.percent)).toEqual([34, 33, 33])
    expect(out.reduce((s, x) => s + x.percent, 0)).toBe(100)
  })

  it('跳过非正、非安全整数的金额', () => {
    const rows = [
      row('shop_buy', '向货郎买', -1, 0),
      row('stall_fee', '摊位费', -1, -5),
      row('trade_tax', '交易税', -1, 2.5),
      row('bounty', '悬赏奖励', 1, 10),
    ]
    expect(expenseShare(rows)).toEqual([])
  })

  it('金额大到接近安全整数上限时仍然精确求和', () => {
    const big = Number.MAX_SAFE_INTEGER - 10
    const out = expenseShare([
      row('shop_buy', '向货郎买', -1, big),
      row('trade_tax', '交易税', -1, 10),
    ])
    expect(out.reduce((s, x) => s + x.percent, 0)).toBe(100)
    expect(out[0].percent).toBe(100)
  })
})
