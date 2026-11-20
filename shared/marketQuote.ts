/**
 * 玩家交易价格行情：把一段时间内的成交样本聚合成一条可读的报价（纯数据）。
 *
 * 纯函数，两端都能调；不进协议、不进存档。
 * ⚠ 窗口长度 24 小时是 demo 自创，官方考据文档没有行情系统数据。
 * 加权求和用 BigInt，避免「大额价格 × 数量」溢出安全整数范围。
 */
import { ITEMS } from './items'
import type { ItemId } from './types'

export const MARKET_WINDOW_MS = 86400000 // 24 小时

export interface MarketSample {
  itemId: ItemId
  /** 单价（正整数五铢） */
  price: number
  /** 本次成交数量 */
  count: number
  /** 成交时刻（毫秒时间戳） */
  at: number
}

export interface MarketQuote {
  itemId: ItemId
  /** 最近一笔成交价 */
  last: number
  /** 数量加权均价（向下取整） */
  avg: number
  low: number
  high: number
  /** 区间总成交数量 */
  volume: number
  /** 区间成交笔数 */
  deals: number
  /** 价差百分比 = (high-low)/avg，四舍五入 */
  spreadPct: number
}

/**
 * 聚合某物品在时间窗口内的有效成交样本；无有效样本或物品不认识返回 null。
 * 非法价格/数量/时间戳、窗口外与未来的样本一律忽略。
 */
export function marketQuote(
  itemId: ItemId,
  samples: readonly MarketSample[],
  now: number,
  windowMs: number = MARKET_WINDOW_MS,
): MarketQuote | null {
  if (typeof itemId !== 'string' || !Object.prototype.hasOwnProperty.call(ITEMS, itemId)) return null
  if (typeof now !== 'number' || !Number.isSafeInteger(now)) return null
  if (!Array.isArray(samples)) return null
  const win =
    typeof windowMs === 'number' && Number.isSafeInteger(windowMs) && windowMs >= 0
      ? windowMs
      : MARKET_WINDOW_MS

  let weightedSum = 0n
  let volumeBig = 0n
  let deals = 0
  let last = 0
  let lastAt = -Infinity
  let low = Infinity
  let high = 0

  for (const s of samples) {
    if (!s || typeof s !== 'object') continue
    if (s.itemId !== itemId) continue
    if (!Number.isSafeInteger(s.price) || s.price < 1) continue
    if (!Number.isSafeInteger(s.count) || s.count < 1) continue
    if (!Number.isSafeInteger(s.at) || s.at < now - win || s.at > now) continue

    deals += 1
    weightedSum += BigInt(s.price) * BigInt(s.count)
    volumeBig += BigInt(s.count)
    // 价格相同（同一毫秒多笔）时取数组中更靠后的那笔
    if (s.at >= lastAt) {
      lastAt = s.at
      last = s.price
    }
    if (s.price < low) low = s.price
    if (s.price > high) high = s.price
  }

  if (deals === 0) return null
  const max = BigInt(Number.MAX_SAFE_INTEGER)
  const volume = Number(volumeBig > max ? max : volumeBig)
  const avgBig = weightedSum / volumeBig
  const avg = Number(avgBig > max ? max : avgBig)
  // 用整数做四舍五入：浮点算 (high-low)/avg*100 会把 102.5 压成 102.4999… 而误舍成 102。
  // (diff*100 + avg/2) / avg 即精确的「四舍五入到整数」，BigInt 避免大额乘法溢出。
  const spreadPct =
    avgBig > 0n
      ? Number(((BigInt(high - low) * 100n + avgBig / 2n) / avgBig))
      : 0
  return { itemId, last, avg, low, high, volume, deals, spreadPct }
}

/** 由前后两条报价的最近成交价得出趋势（非法输入按持平处理）。 */
export function priceTrend(currentLast: number, previousLast: number): 'up' | 'down' | 'flat' {
  if (!Number.isSafeInteger(currentLast) || !Number.isSafeInteger(previousLast)) return 'flat'
  if (currentLast > previousLast) return 'up'
  if (currentLast < previousLast) return 'down'
  return 'flat'
}
