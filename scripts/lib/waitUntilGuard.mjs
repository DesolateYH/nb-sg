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

/** 审计时最多展开这么多次真实循环，避免超大 ms 把审计本身拖死。 */
export const AUDIT_MAX_PROBES = 10000

/**
 * 不变量审计：逐样本复算 waitPlan；若样本自带 plan，则逐字段比对；
 * 规模可承受时用真实 `i * interval < ms` 循环复算探针次数，确认派生口径没漂。
 * 坏样本只记 anomaly，不抛错。
 */
export function auditWaitGuards(samples) {
  const anomalies = []
  if (!Array.isArray(samples)) return { ok: false, anomalies: [{ index: -1, reason: 'samples 非数组' }] }
  for (let idx = 0; idx < samples.length; idx++) {
    const sample = samples[idx]
    if (!sample || typeof sample !== 'object') {
      anomalies.push({ index: idx, reason: '样本非对象' })
      continue
    }
    const { ms, intervalMs, plan } = sample
    const expected = waitPlan(ms, intervalMs)
    if (!Number.isFinite(expected.interval) || expected.interval < MIN_INTERVAL_MS) {
      anomalies.push({ index: idx, reason: '守门后步长非法', interval: expected.interval })
      continue
    }
    if (plan !== undefined) {
      if (!plan || typeof plan !== 'object') {
        anomalies.push({ index: idx, reason: 'plan 非对象' })
      } else {
        for (const key of ['interval', 'probes', 'guarded']) {
          if (!Object.is(plan[key], expected[key])) {
            anomalies.push({ index: idx, reason: `plan.${key} 不一致`, expected: expected[key], got: plan[key] })
          }
        }
      }
    }
    if (Number.isFinite(ms) && ms > 0 && expected.probes <= AUDIT_MAX_PROBES) {
      let actual = 0
      for (let i = 0; i * expected.interval < ms; i++) {
        actual++
        if (actual > expected.probes) break
      }
      if (actual !== expected.probes) {
        anomalies.push({ index: idx, reason: '探针次数与循环口径不一致', expected: expected.probes, got: actual })
      }
    }
    if (waitPlanText(expected) === '') anomalies.push({ index: idx, reason: '文案为空' })
  }
  return { ok: anomalies.length === 0, anomalies }
}

/** 覆盖所有已知非法 interval 与 ms 边界的固定自检集。 */
export function waitGuardSelfCheck() {
  const intervals = [200, 100, 1, 1.5, 7, 0, -1, -0, NaN, Infinity, -Infinity, Number.MIN_VALUE, 0.5, null, '200']
  const mss = [0, -10, 1, 7, 500, 600, 1000, 1234.5, NaN, Infinity]
  const samples = []
  for (const ms of mss) for (const intervalMs of intervals) samples.push({ ms, intervalMs })
  const result = auditWaitGuards(samples)
  return { ok: result.ok, samples: samples.length, anomalies: result.anomalies }
}
