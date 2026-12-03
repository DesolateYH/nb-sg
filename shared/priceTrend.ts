/**
 * 物价走势解读：把一段时间内的成交价读成「涨了还是跌了」（纯数据）。
 *
 * 纯函数，两端都能调；不进协议、不进存档。只读玩家成交样本，不改价表。
 * ⚠ 窗口沿用 marketQuote 的 24 小时（demo 自创）；涨跌幅的持平带见 FLAT_BAND_PCT（demo 自创）。
 * 计划调用方：摊位与拍卖的行情面板（尚未接线）。
 */
import { MARKET_WINDOW_MS } from './marketQuote'

export interface PriceSample {
  /** 成交时刻，毫秒时间戳 */
  at: number
  /** 单价，正安全整数五铢 */
  price: number
}

export interface TrendReading {
  /** 窗口内时间最早的成交价 */
  first: number
  /** 窗口内时间最晚的成交价 */
  last: number
  /** 计入的有效样本笔数 */
  count: number
}

/**
 * 取窗口内有效样本的首尾成交价。有效样本不足两笔（一笔无法判断走势）返回 null。
 * 价格非正整数、时刻非安全整数、晚于 now、早于窗口的样本一律跳过。
 */
export function trendReading(
  samples: readonly PriceSample[],
  now: number,
  windowMs: number = MARKET_WINDOW_MS,
): TrendReading | null {
  if (!Array.isArray(samples)) return null
  if (!Number.isSafeInteger(now)) return null
  const win = Number.isSafeInteger(windowMs) && windowMs >= 0 ? windowMs : MARKET_WINDOW_MS
  let earliest = Infinity
  let latest = -Infinity
  let first = 0
  let last = 0
  let count = 0
  for (const s of samples) {
    if (!s || typeof s !== 'object') continue
    if (!Number.isSafeInteger(s.price) || s.price < 1) continue
    if (!Number.isSafeInteger(s.at) || s.at < now - win || s.at > now) continue
    count += 1
    if (s.at < earliest) {
      earliest = s.at
      first = s.price
    }
    if (s.at >= latest) {
      latest = s.at
      last = s.price
    }
  }
  if (count < 2) return null
  return { first, last, count }
}
