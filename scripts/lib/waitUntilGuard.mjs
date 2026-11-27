/**
 * waitUntil 的 intervalMs 守门：把外部传入的间隔收窄成一个有限正步长。
 *
 * 只判 `> 0` 不够：
 *  - `Infinity` 虽为正，但 `0 * Infinity` 是 NaN，循环一次都不跑（静默返回 null）；
 *  - `Number.MIN_VALUE` 虽为正，步长趋零会让 `i * step < ms` 实际上永不停止。
 * 因此统一要求「有限且 >= MIN_INTERVAL_MS」，否则退化为默认间隔。
 */
export const DEFAULT_INTERVAL_MS = 200
export const MIN_INTERVAL_MS = 1

/**
 * 返回可用于轮询的步长：有限且 >= MIN_INTERVAL_MS 的原样保留，
 * 其余（含非数字类型、非有限值、非正值、过小正值）退化为 fallback。
 * fallback 自身非法时回落到 DEFAULT_INTERVAL_MS，避免把守门又绕开。
 */
export function safeIntervalMs(value, fallback = DEFAULT_INTERVAL_MS) {
  const safeFallback = Number.isFinite(fallback) && fallback >= MIN_INTERVAL_MS
    ? fallback
    : DEFAULT_INTERVAL_MS
  if (!Number.isFinite(value) || value < MIN_INTERVAL_MS) return safeFallback
  return value
}
