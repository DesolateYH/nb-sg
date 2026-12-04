/**
 * 摆摊周报：一周里摆摊的进出。纯函数；不进协议/存档。
 *
 * 输入是 weeklyLedgerBreakdown 的输出（每个原因一行）。只取 stall_sale（摆摊成交）与 stall_fee（摊位费）。
 * ⚠ 不扣交易税：trade_tax 是所有玩家间成交共用的原因，账本里没有「这笔税属于摆摊」的标记，
 * 硬扣会把非摆摊成交的税算到摊上。所以 net 是「摆摊成交 - 摊位费」，税另在周报的交易税一栏看。
 * 计划调用方：周报面板的摆摊一栏（尚未接线；stall_sale 尚未由摆摊流程写入账本）。
 */
import type { LedgerReason, ReasonTotal } from './weeklyLedger'

export interface StallWeek {
  /** 摆摊成交入账合计 */
  sales: number
  /** 摊位费合计 */
  fees: number
  /** sales - fees，可为负 */
  net: number
}

/** 取一个原因在本周的金额；没有这一行或金额非正安全整数时为 0 */
function amountOf(rows: readonly ReasonTotal[], reason: LedgerReason): number {
  const hit = rows.find((r) => r && r.reason === reason)
  if (!hit || !Number.isSafeInteger(hit.amount) || hit.amount <= 0) return 0
  return hit.amount
}

/** 输入不是数组返回 null；没有摆摊记录时三项为 0。 */
export function stallWeekReport(rows: readonly ReasonTotal[]): StallWeek | null {
  if (!Array.isArray(rows)) return null
  const sales = amountOf(rows, 'stall_sale')
  const fees = amountOf(rows, 'stall_fee')
  return { sales, fees, net: sales - fees }
}

/**
 * 一句话读数。报告为 null 或本周既没卖也没交摊位费时返回空串，调用方据此不画这一行。
 * 净额为正写「净赚」、为负写「净亏」（取绝对值）、为零写「不赚不亏」，与 stallProfitText 同一套措辞。
 */
export function stallWeekText(w: StallWeek | null): string {
  if (!w || (w.sales === 0 && w.fees === 0)) return ''
  const verdict = w.net > 0 ? `净赚 ${w.net} 五铢`
    : w.net < 0 ? `净亏 ${-w.net} 五铢`
      : '不赚不亏'
  return `本周摆摊卖出 ${w.sales} 五铢，摊位费 ${w.fees} 五铢，${verdict}`
}
