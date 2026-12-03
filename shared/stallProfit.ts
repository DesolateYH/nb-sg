/**
 * 摆摊收益估算：一摊摆下来大概能落袋多少五铢（纯数据）。
 *
 * 纯函数，两端都能调；不进协议、不进存档。只做估算，不替代真实成交。
 * 摊位费、交易税、建议价全部复用 stallTrade.ts 与 playerTradeTax.ts 的既有口径，不引入第二套费率。
 * ⚠ 成交率与「摊位费开摊即付、不管卖没卖出」是估算假设（demo 自创）。
 * 计划调用方：摆摊面板的「预计收益」一行（尚未接线）。
 */
import { tradeTax } from './playerTradeTax'

/**
 * 摆出去的货按成交率折算卖出件数，向下取整。
 * 件数须为非负安全整数；成交率夹到 0..100，非有限值按 0 处理。非法件数返回 0。
 */
export function soldUnits(units: number, soldPct: number): number {
  if (!Number.isSafeInteger(units) || units < 0) return 0
  if (!Number.isFinite(soldPct)) return 0
  const pct = Math.min(100, Math.max(0, soldPct))
  return Math.floor((units * pct) / 100)
}

/**
 * 一件货在摊上成交一次，卖家实得 = 单价 - 交易税（playerTradeTax 的口径）。
 * 单价非正整数返回 null。
 */
export function perUnitNet(ask: number): number | null {
  if (!Number.isSafeInteger(ask) || ask < 1) return null
  return tradeTax(ask).net
}
