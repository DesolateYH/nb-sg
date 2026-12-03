/**
 * 五铢按周流水：把一串五铢进出账汇成「这一周赚了多少、花了多少」（纯数据）。
 *
 * 纯函数，两端都能调；不进协议、不进存档。只读已经发生的账目，不印钱、不改余额。
 * ⚠ 「一周」= 7 天，从 UTC 纪元（1970-01-01 00:00）起整周切分，与服务器时区无关。demo 自创。
 * 计划调用方：人物页的经济小结（尚未接线，见 DEFERRED.md）。
 */

/** 一周的毫秒数。⚠ demo 自创 */
export const WEEK_MS = 7 * 86400000

/** 一天的毫秒数，dailyNet 用。⚠ demo 自创（UTC 日） */
export const DAY_MS = 86400000

/**
 * 第几周（从 UTC 纪元起算的整周序号）。
 * 非法时刻（负数、小数、非安全整数）返回 null，不伪造周号。
 */
export function weekOf(at: number): number | null {
  if (typeof at !== 'number' || !Number.isSafeInteger(at) || at < 0) return null
  return Math.floor(at / WEEK_MS)
}

/**
 * 流水原因。名字全部取自既有系统：货郎买卖（shared/npc.ts）、摆摊（stallTrade）、
 * 寄售（consignment）、交易税（playerTradeTax）、悬赏（bounty）、怪物掉落（mobs）。
 * `dir`：+1 是进账，-1 是出账。方向由原因决定，账目本身只记正金额。
 */
export const LEDGER_REASONS = {
  shop_sell: { label: '卖给货郎', dir: 1 },
  shop_buy: { label: '向货郎买', dir: -1 },
  stall_sale: { label: '摆摊成交', dir: 1 },
  stall_fee: { label: '摊位费', dir: -1 },
  consign_payout: { label: '寄售到账', dir: 1 },
  trade_tax: { label: '交易税', dir: -1 },
  bounty: { label: '悬赏奖励', dir: 1 },
  mob_drop: { label: '怪物掉落', dir: 1 },
} as const

export type LedgerReason = keyof typeof LEDGER_REASONS

/** 原因是否认得。原型链键（constructor 等）不算，用自有键判断 */
export function isLedgerReason(v: unknown): v is LedgerReason {
  return typeof v === 'string' && Object.prototype.hasOwnProperty.call(LEDGER_REASONS, v)
}

export interface LedgerEntry {
  /** 发生时刻，毫秒时间戳 */
  at: number
  /** 金额，正安全整数；方向看 reason */
  amount: number
  reason: LedgerReason
}

/** 一条账目是否可用于汇总：时刻可归周、金额为正安全整数、原因认得 */
export function validEntry(e: unknown): e is LedgerEntry {
  if (!e || typeof e !== 'object') return false
  const x = e as Record<string, unknown>
  return weekOf(x.at as number) !== null
    && typeof x.amount === 'number'
    && Number.isSafeInteger(x.amount)
    && x.amount > 0
    && isLedgerReason(x.reason)
}

export interface WeeklyTotals {
  week: number
  /** 进账合计 */
  income: number
  /** 出账合计（正数） */
  expense: number
  /** income - expense，可为负 */
  net: number
  /** 计入的合法账目笔数 */
  count: number
}

/**
 * 汇总某一周的进出。只计目标周内的合法账目（validEntry 不过的跳过）。
 * 求和用 BigInt，逐笔相加不会在中途溢出安全整数；结果超出安全范围时夹到上限。
 * 周号非法或账本不是数组返回 null。
 */
export function weeklyLedger(
  entries: readonly LedgerEntry[],
  week: number,
): WeeklyTotals | null {
  if (typeof week !== 'number' || !Number.isSafeInteger(week) || week < 0) return null
  if (!Array.isArray(entries)) return null
  let income = 0n
  let expense = 0n
  let count = 0
  for (const e of entries) {
    if (!validEntry(e) || weekOf(e.at) !== week) continue
    const dir = LEDGER_REASONS[e.reason].dir
    if (dir > 0) income += BigInt(e.amount)
    else expense += BigInt(e.amount)
    count += 1
  }
  const cap = (v: bigint): number => {
    const max = BigInt(Number.MAX_SAFE_INTEGER)
    return Number(v > max ? max : v)
  }
  const inc = cap(income)
  const exp = cap(expense)
  return { week, income: inc, expense: exp, net: inc - exp, count }
}

export interface ReasonTotal {
  reason: LedgerReason
  label: string
  dir: 1 | -1
  /** 该原因在本周的合计（正数） */
  amount: number
}

/**
 * 某一周按原因拆分的合计，金额从大到小；金额相同时按 LEDGER_REASONS 的书写顺序。
 * 只列本周出现过的原因。周号非法返回 null；账本不是数组按空账本处理。
 */
export function weeklyLedgerBreakdown(
  entries: readonly LedgerEntry[],
  week: number,
): ReasonTotal[] | null {
  if (typeof week !== 'number' || !Number.isSafeInteger(week) || week < 0) return null
  const order = Object.keys(LEDGER_REASONS) as LedgerReason[]
  const sums = new Map<LedgerReason, bigint>()
  if (Array.isArray(entries)) {
    for (const e of entries) {
      if (!validEntry(e) || weekOf(e.at) !== week) continue
      sums.set(e.reason, (sums.get(e.reason) ?? 0n) + BigInt(e.amount))
    }
  }
  const max = BigInt(Number.MAX_SAFE_INTEGER)
  const rows: ReasonTotal[] = []
  for (const reason of order) {
    const sum = sums.get(reason)
    if (sum === undefined) continue
    const def = LEDGER_REASONS[reason]
    rows.push({ reason, label: def.label, dir: def.dir, amount: Number(sum > max ? max : sum) })
  }
  // Array.prototype.sort 稳定（ES2019+），同金额保持表内顺序
  rows.sort((a, b) => b.amount - a.amount)
  return rows
}

export interface IncomeShare {
  reason: LedgerReason
  label: string
  /** 整数百分比；同一周内所有进账来源的占比合计恰为 100 */
  percent: number
}

/**
 * 进账来源占比（最大余数法）：先按金额向下取整百分比，再把剩下的几个百分点
 * 分给小数部分最大的来源，同余数按原因表顺序。出账原因不计。没有进账返回空数组。
 */
export function incomeShare(rows: readonly ReasonTotal[]): IncomeShare[] {
  if (!Array.isArray(rows)) return []
  const inc = rows.filter((r) => r && r.dir === 1 && Number.isSafeInteger(r.amount) && r.amount > 0)
  const total = inc.reduce((s, r) => s + BigInt(r.amount), 0n)
  if (total === 0n) return []
  const parts = inc.map((r) => {
    const scaled = BigInt(r.amount) * 100n
    return { r, q: scaled / total, rem: scaled % total }
  })
  let left = 100n - parts.reduce((s, p) => s + p.q, 0n)
  const order = parts.map((_, i) => i).sort((a, b) =>
    parts[b].rem > parts[a].rem ? 1 : parts[b].rem < parts[a].rem ? -1 : a - b)
  for (const i of order) {
    if (left <= 0n) break
    parts[i].q += 1n
    left -= 1n
  }
  return parts.map((p) => ({ reason: p.r.reason, label: p.r.label, percent: Number(p.q) }))
}

/**
 * 本周与上周净额比较的一行读数。cur 为 null（周号非法 / 无数据）时返回空串。
 * 上周无数据时只报本周净额，进账或出账用不同措辞。
 */
export function weekDeltaText(prev: WeeklyTotals | null, cur: WeeklyTotals | null): string {
  if (!cur) return ''
  if (!prev) return cur.net >= 0 ? `本周净进账 ${cur.net} 五铢` : `本周净出账 ${-cur.net} 五铢`
  const diff = cur.net - prev.net
  if (diff > 0) return `比上周多净进 ${diff} 五铢`
  if (diff < 0) return `比上周少净进 ${-diff} 五铢`
  return '与上周持平'
}

/**
 * 某一周里每个 UTC 日的净额（进账减出账），固定七个桶：桶 0 是本周第一天。
 * 只计目标周内的合法账目。周号非法返回 null。
 */
export function dailyNet(entries: readonly LedgerEntry[], week: number): number[] | null {
  if (typeof week !== 'number' || !Number.isSafeInteger(week) || week < 0) return null
  const days: bigint[] = [0n, 0n, 0n, 0n, 0n, 0n, 0n]
  if (!Array.isArray(entries)) return days.map((v) => Number(v))
  const start = week * WEEK_MS
  for (const e of entries) {
    if (!validEntry(e) || weekOf(e.at) !== week) continue
    const bucket = Math.floor((e.at - start) / DAY_MS)
    const dir = LEDGER_REASONS[e.reason].dir
    days[bucket] += dir > 0 ? BigInt(e.amount) : -BigInt(e.amount)
  }
  return days.map((v) => Number(v))
}
