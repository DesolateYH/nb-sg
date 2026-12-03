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

/**
 * 从原价到现价的涨跌幅，整数百分比。半数向远离零的方向取整（11.1 → 11，0.5 → 1，-0.5 → -1）。
 * 用 BigInt 做整数四舍五入，避免浮点把 0.5 误算成 0.4999…。
 * 原价或现价不是正安全整数时返回 null（原价为 0 无法算比例）。
 */
export function trendChangePct(first: number, last: number): number | null {
  if (!Number.isSafeInteger(first) || first < 1) return null
  if (!Number.isSafeInteger(last) || last < 1) return null
  const diff = BigInt(last) - BigInt(first)
  const den = BigInt(first)
  const absDiff = diff < 0n ? -diff : diff
  // 四舍五入：floor((2·|diff|·100 + den) / (2·den))，即 |diff|·100/den 的半数进位
  const q = (2n * absDiff * 100n + den) / (2n * den)
  const pct = Number(q)
  return diff < 0n ? -pct : pct
}

/** 持平带：|涨跌幅| 小于这个百分比算持平。⚠ demo 自创 */
export const FLAT_BAND_PCT = 5

export type TrendDirection = 'up' | 'down' | 'flat'

/** 涨跌幅归为涨、跌、持平。带的边界（正好 FLAT_BAND_PCT）算有动。null / 非整数返回 null */
export function trendDirection(pct: number | null): TrendDirection | null {
  if (pct === null || !Number.isSafeInteger(pct)) return null
  if (Math.abs(pct) < FLAT_BAND_PCT) return 'flat'
  return pct > 0 ? 'up' : 'down'
}

/**
 * 把一段走势写成一句玩家能读的话（窗口长度写死为 24 小时，与 MARKET_WINDOW_MS 一致）。
 * 读数为 null、或首价无效导致涨跌幅算不出时返回空串，调用方据此不画这一行。
 */
export function trendSentence(reading: TrendReading | null): string {
  if (!reading) return ''
  const pct = trendChangePct(reading.first, reading.last)
  const dir = trendDirection(pct)
  if (pct === null || dir === null) return ''
  if (dir === 'flat') return `近 24 小时成交价大致持平，约 ${reading.last} 五铢`
  const verb = dir === 'up' ? '涨' : '跌'
  const word = dir === 'up' ? '涨到' : '跌到'
  const size = Math.abs(pct)
  return `近 24 小时成交价由 ${reading.first} ${word} ${reading.last}，${verb} ${size}%`
}

/** 行情稳定度的分档上限（价差百分比）。⚠ demo 自创：10 以内稳定，30 以内波动，其余剧烈 */
export const STABLE_MAX_SPREAD_PCT = 10
export const VOLATILE_MAX_SPREAD_PCT = 30

export type VolatilityTier = '稳定' | '波动' | '剧烈'

/**
 * 按 marketQuote 的价差百分比（spreadPct）给行情分档。非负有限整数才有意义，
 * 负数、小数、非有限返回 null。
 */
export function volatilityTier(spreadPct: number): VolatilityTier | null {
  if (!Number.isSafeInteger(spreadPct) || spreadPct < 0) return null
  if (spreadPct <= STABLE_MAX_SPREAD_PCT) return '稳定'
  if (spreadPct <= VOLATILE_MAX_SPREAD_PCT) return '波动'
  return '剧烈'
}
