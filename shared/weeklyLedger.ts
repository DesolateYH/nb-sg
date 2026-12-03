/**
 * 五铢按周流水：把一串五铢进出账汇成「这一周赚了多少、花了多少」（纯数据）。
 *
 * 纯函数，两端都能调；不进协议、不进存档。只读已经发生的账目，不印钱、不改余额。
 * ⚠ 「一周」= 7 天，从 UTC 纪元（1970-01-01 00:00）起整周切分，与服务器时区无关。demo 自创。
 * 计划调用方：人物页的经济小结（尚未接线，见 DEFERRED.md）。
 */

/** 一周的毫秒数。⚠ demo 自创 */
export const WEEK_MS = 7 * 86400000

/**
 * 第几周（从 UTC 纪元起算的整周序号）。
 * 非法时刻（负数、小数、非安全整数）返回 null，不伪造周号。
 */
export function weekOf(at: number): number | null {
  if (typeof at !== 'number' || !Number.isSafeInteger(at) || at < 0) return null
  return Math.floor(at / WEEK_MS)
}
