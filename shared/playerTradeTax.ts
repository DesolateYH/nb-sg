/**
 * 玩家间交易税：把一笔成交的五铢额拆成「计税基数 / 税 / 卖家实收」。
 *
 * 纯函数，两端都能调；不进协议、不进存档。
 * ⚠ 数值全部 demo 自创：免税额度 100、税率 5%。官方考据文档没有玩家交易税数据。
 * 设计意图：小额交易免税鼓励新手互通，大额成交抽 5% 作为五铢回收口，抑制通胀。
 */
export const TRADE_TAX_EXEMPT = 100
export const TRADE_TAX_RATE_BPS = 500 // 万分比：500 = 5%

export interface TradeTax {
  /** 有效化后的成交额（非法输入归零） */
  gross: number
  /** 免税额度 */
  exempt: number
  /** 实际计税基数 = max(0, gross - exempt) */
  taxable: number
  /** 税率（万分比） */
  rateBps: number
  /** 税额，向下取整（玩家永不超付） */
  tax: number
  /** 卖家实收 = gross - tax */
  net: number
}

/**
 * 计算一笔成交的税。
 *
 * 边界：负数、NaN、Infinity、小数、超过 MAX_SAFE_INTEGER 的金额一律按 0 处理，
 * 避免出现「负税」（变相印钞）或不可靠的浮点结果。
 * 用除以 20（= 10000/500）而非乘 500 再除，避免大额乘法溢出安全整数范围。
 */
export function tradeTax(amount: number): TradeTax {
  const valid = typeof amount === 'number' && Number.isSafeInteger(amount) && amount >= 0
  const gross = valid ? amount : 0
  const taxable = gross > TRADE_TAX_EXEMPT ? gross - TRADE_TAX_EXEMPT : 0
  const tax = Math.floor(taxable / (10000 / TRADE_TAX_RATE_BPS))
  return {
    gross,
    exempt: TRADE_TAX_EXEMPT,
    taxable,
    rateBps: TRADE_TAX_RATE_BPS,
    tax,
    net: gross - tax,
  }
}
