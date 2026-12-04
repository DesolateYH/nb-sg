/**
 * 五铢用途（出账）占比：一周的钱都花在了哪几项上。纯函数；不进协议/存档。
 *
 * 与 weeklyLedger.ts 的 incomeShare 对称，只是方向相反。计划调用方：周报面板的
 * 「五铢用途」一栏（尚未接线）；输入来自 weeklyLedgerBreakdown 的输出。
 */
import type { LedgerReason, ReasonTotal } from './weeklyLedger'

export interface ExpenseShare {
  reason: LedgerReason
  label: string
  /** 整数百分比；同一周内所有出账用途的占比合计恰为 100 */
  percent: number
}

/**
 * 出账用途占比（最大余数法）：先按金额向下取整百分比，再把剩下的几个百分点
 * 分给小数部分最大的用途，同余数按输入顺序。进账原因不计。没有出账返回空数组。
 * 金额须为正安全整数，否则该行跳过；非数组输入返回空数组。
 */
export function expenseShare(rows: readonly ReasonTotal[]): ExpenseShare[] {
  if (!Array.isArray(rows)) return []
  const out = rows.filter((r) => r && r.dir === -1 && Number.isSafeInteger(r.amount) && r.amount > 0)
  const total = out.reduce((s, r) => s + BigInt(r.amount), 0n)
  if (total === 0n) return []
  const parts = out.map((r) => {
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
