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

/**
 * 派生一次等待计划：守门后的 interval、按 `i * interval < ms` 口径的探针次数，
 * 以及输入是否被守门修正过。非有限或 <=0 的 ms 视为不发起轮询（probes=0）。
 */
export function waitPlan(ms, intervalMs) {
  const interval = safeIntervalMs(intervalMs)
  const guarded = !Object.is(interval, intervalMs)
  let probes = 0
  if (Number.isFinite(ms) && ms > 0) {
    const n = Math.ceil(ms / interval)
    if (Number.isFinite(n) && n > 0) probes = n
  }
  return { interval, probes, guarded }
}

/** 把 waitPlan 的结果拼成稳定中文文案；坏计划返回空串。 */
export function waitPlanText(plan) {
  if (!plan || typeof plan !== 'object') return ''
  const { interval, probes, guarded } = plan
  if (!Number.isFinite(interval) || interval <= 0 || !Number.isFinite(probes) || probes < 0) return ''
  const base = `每 ${interval}ms 探一次，最多 ${probes} 次`
  return guarded === true ? `${base}（非法间隔已修正）` : base
}
