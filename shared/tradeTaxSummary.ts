/**
 * 一批玩家间成交的交易税合计：这些笔一共交了多少税、免税了多少、综合税率几何。
 * 纯函数；不进协议/存档。税率与免税额度全部沿用 playerTradeTax.ts 的口径。
 *
 * 计划调用方：交易面板的「本次交税」读数与周报的交易税一栏（尚未接线）。
 */
import { TRADE_TAX_EXEMPT, tradeTax } from './playerTradeTax'

export interface TradeTaxSummary {
  /** 计入的成交笔数（非法金额跳过） */
  trades: number
  /** 成交额合计，超出安全整数时夹到上限 */
  gross: number
  /** 税额合计（逐笔向下取整后相加） */
  tax: number
  /** 免税部分合计：每笔 min(成交额, 免税额度) 之和 */
  exempt: number
  /** 综合税率（万分比，向下取整）；没有成交额时为 0 */
  effectiveBps: number
}

const MAX = BigInt(Number.MAX_SAFE_INTEGER)
const cap = (v: bigint): number => Number(v > MAX ? MAX : v)

/**
 * 逐笔计税后合计。金额须为非负安全整数，其它输入（负数、小数、NaN、非数字）跳过。
 * 求和用 BigInt，中途不溢出；成交额合计超上限时夹到 MAX_SAFE_INTEGER。
 */
export function tradeTaxSummary(amounts: readonly number[]): TradeTaxSummary {
  let trades = 0
  let gross = 0n
  let tax = 0n
  let exempt = 0n
  if (Array.isArray(amounts)) {
    for (const a of amounts) {
      if (typeof a !== 'number' || !Number.isSafeInteger(a) || a < 0) continue
      const t = tradeTax(a)
      trades += 1
      gross += BigInt(t.gross)
      tax += BigInt(t.tax)
      exempt += BigInt(Math.min(t.gross, TRADE_TAX_EXEMPT))
    }
  }
  const effectiveBps = gross === 0n ? 0 : Number((tax * 10000n) / gross)
  return { trades, gross: cap(gross), tax: cap(tax), exempt: cap(exempt), effectiveBps }
}

/** 一句玩家能读的话。没有成交返回空串，调用方据此不画这一行。 */
export function tradeTaxText(s: TradeTaxSummary): string {
  if (!s || s.trades === 0) return ''
  return `${s.trades} 笔成交共交税 ${s.tax} 五铢（综合税率 ${(s.effectiveBps / 100).toFixed(2)}%）`
}
