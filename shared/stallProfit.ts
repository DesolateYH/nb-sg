/**
 * 摆摊收益估算：一摊摆下来大概能落袋多少五铢（纯数据）。
 *
 * 纯函数，两端都能调；不进协议、不进存档。只做估算，不替代真实成交。
 * 摊位费、交易税、建议价全部复用 stallTrade.ts 与 playerTradeTax.ts 的既有口径，不引入第二套费率。
 * ⚠ 成交率与「摊位费开摊即付、不管卖没卖出」是估算假设（demo 自创）。
 * 计划调用方：摆摊面板的「预计收益」一行（尚未接线）。
 */
import { stallFee } from './stallTrade'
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

export interface StallNet {
  /** 卖出件数 */
  sold: number
  /** 成交总额 */
  gross: number
  /** 交易税合计（每件单独计税） */
  tax: number
  /** 摊位费，开摊即付 */
  fee: number
  /** gross - tax - fee，可为负 */
  net: number
}

/**
 * 一摊的预计净收益。成交额扣交易税（逐件计），再扣摊位费（不论卖没卖出都付）。
 * 单价非法、或成交额超出安全整数返回 null。
 */
export function stallNet(
  ask: number,
  units: number,
  soldPct: number,
  slots: number,
  durationMin: number,
): StallNet | null {
  const per = perUnitNet(ask)
  if (per === null) return null
  const sold = soldUnits(units, soldPct)
  const gross = sold * ask
  if (!Number.isSafeInteger(gross)) return null
  const tax = sold * (ask - per)
  const fee = stallFee(slots, durationMin)
  return { sold, gross, tax, fee, net: gross - tax - fee }
}

/**
 * 回本要卖出的最少件数：摊位费 ÷ 每件实得，向上取整。单价非法返回 null。
 */
export function stallBreakEvenUnits(ask: number, slots: number, durationMin: number): number | null {
  const per = perUnitNet(ask)
  if (per === null) return null
  return Math.ceil(stallFee(slots, durationMin) / per)
}
