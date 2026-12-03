import { describe, expect, it } from 'vitest'
import {
  DAY_MS,
  dailyNet,
  type LedgerEntry,
  type LedgerReason,
  LEDGER_REASONS,
  WEEK_MS,
  isLedgerReason,
  validEntry,
  weekOf,
  weeklyLedger,
  weeklyLedgerBreakdown,
  incomeShare,
  weekDeltaText,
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

describe('weeklyLedger 一周进出汇总', () => {
  const at = (w: number, k = 0) => w * WEEK_MS + k
  const entries: LedgerEntry[] = [
    { at: at(2, 1), amount: 100, reason: 'shop_sell' },
    { at: at(2, 2), amount: 30, reason: 'shop_buy' },
    { at: at(2, 3), amount: 40, reason: 'mob_drop' },
    { at: at(1, 0), amount: 999, reason: 'bounty' }, // 上一周，不计入第 2 周
    { at: at(2, 4), amount: 0, reason: 'bounty' }, // 非法金额，跳过
    { at: at(2, 5), amount: 7, reason: 'nope' as never }, // 未知原因，跳过
  ]

  it('只汇总目标周的合法账目：进账、出账、净额、笔数', () => {
    expect(weeklyLedger(entries, 2)).toEqual({ week: 2, income: 140, expense: 30, net: 110, count: 3 })
  })

  it('全是出账时净额为负；空账本给全零', () => {
    expect(weeklyLedger([{ at: at(5), amount: 12, reason: 'stall_fee' }], 5))
      .toEqual({ week: 5, income: 0, expense: 12, net: -12, count: 1 })
    expect(weeklyLedger([], 2)).toEqual({ week: 2, income: 0, expense: 0, net: 0, count: 0 })
  })

  it('周号非法或账本不是数组时返回 null', () => {
    expect(weeklyLedger(entries, -1)).toBeNull()
    expect(weeklyLedger(entries, 1.5)).toBeNull()
    expect(weeklyLedger(null as never, 2)).toBeNull()
  })
})

describe('weeklyLedgerBreakdown 按原因拆分', () => {
  const at = (w: number, k = 0) => w * WEEK_MS + k

  it('同一原因的金额相加，按金额从大到小，金额相同按原因表的书写顺序', () => {
    const sample: LedgerEntry[] = [
      { at: at(3, 1), amount: 50, reason: 'mob_drop' },
      { at: at(3, 2), amount: 20, reason: 'shop_sell' },
      { at: at(3, 3), amount: 30, reason: 'mob_drop' },
      { at: at(3, 4), amount: 60, reason: 'shop_sell' }, // 卖给货郎合计 80，与怪物掉落 80 对平：shop_sell 在原因表里先于 mob_drop
      { at: at(3, 5), amount: 10, reason: 'stall_fee' },
      { at: at(4, 0), amount: 999, reason: 'bounty' }, // 别的周
    ]
    const rows = weeklyLedgerBreakdown(sample, 3)
    expect(rows).toEqual([
      { reason: 'shop_sell', label: '卖给货郎', dir: 1, amount: 80 },
      { reason: 'mob_drop', label: '怪物掉落', dir: 1, amount: 80 },
      { reason: 'stall_fee', label: '摊位费', dir: -1, amount: 10 },
    ])
  })

  it('空账本给空数组；周号非法返回 null', () => {
    expect(weeklyLedgerBreakdown([], 3)).toEqual([])
    expect(weeklyLedgerBreakdown([], -2)).toBeNull()
  })
})

describe('dailyNet 一周内每天的净额，七个桶，按 UTC 日切分', () => {
  const w = 2
  const base = w * WEEK_MS

  it('同一天内的账目归入同一桶；桶 0 是本周（纪元起算）的第一个 UTC 日', () => {
    const net = dailyNet([
      { at: base + 1, amount: 100, reason: 'shop_sell' }, // 第 0 天，偏移 1 ms 也算第 0 天
      { at: base + DAY_MS - 1, amount: 30, reason: 'shop_buy' }, // 仍是第 0 天
      { at: base + 3 * DAY_MS + 5, amount: 10, reason: 'mob_drop' }, // 第 3 天
      { at: base + 6 * DAY_MS + 9, amount: 5, reason: 'bounty' }, // 第 6 天
      { at: base + WEEK_MS + 1, amount: 999, reason: 'bounty' }, // 下一周，忽略
    ], w)
    expect(net).toEqual([70, 0, 0, 10, 0, 0, 5])
  })

  it('周号非法返回 null', () => {
    expect(dailyNet([], -1)).toBeNull()
  })
})

describe('incomeShare 进账来源占比，整数百分比合计恰为 100', () => {
  const row = (reason: LedgerReason, amount: number) => ({
    reason,
    label: LEDGER_REASONS[reason].label,
    dir: LEDGER_REASONS[reason].dir,
    amount,
  })

  it('三等分时最大余数法补齐：34 + 33 + 33，余数先给表内靠前的', () => {
    const shares = incomeShare([
      row('shop_sell', 1),
      row('mob_drop', 1),
      row('bounty', 1),
    ])
    expect(shares.map((s) => s.percent)).toEqual([34, 33, 33])
    expect(shares.reduce((s, x) => s + x.percent, 0)).toBe(100)
  })

  it('出账原因不参与占比；没有进账时返回空数组', () => {
    expect(incomeShare([row('shop_buy', 50), row('mob_drop', 50)]).map((s) => s.reason))
      .toEqual(['mob_drop'])
    expect(incomeShare([row('stall_fee', 9)])).toEqual([])
    expect(incomeShare([])).toEqual([])
  })
})

describe('weekDeltaText 与上周比较的一行读数', () => {
  const t = (week: number, net: number) => ({ week, income: 0, expense: 0, net, count: 0 })

  it('上周无账时只报本周净额，进账与出账用不同措辞', () => {
    expect(weekDeltaText(null, t(5, 40))).toBe('本周净进账 40 五铢')
    expect(weekDeltaText(null, t(5, -15))).toBe('本周净出账 15 五铢')
  })

  it('与上周比：多、少、持平三种说法', () => {
    expect(weekDeltaText(t(4, 100), t(5, 130))).toBe('比上周多净进 30 五铢')
    expect(weekDeltaText(t(4, 100), t(5, 60))).toBe('比上周少净进 40 五铢')
    expect(weekDeltaText(t(4, 100), t(5, 100))).toBe('与上周持平')
  })

  it('本周为 null 时返回空串，调用方据此不画这一行', () => {
    expect(weekDeltaText(t(4, 100), null)).toBe('')
  })
})
