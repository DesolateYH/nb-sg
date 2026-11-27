/**
 * guide-check 的 waitQuest 抽成可注入探针/时钟的通用轮询。
 * 语义与原实现一致：每 intervalMs 探一次，谓词命中立刻返回，超时返回最后值。
 */
// 非法 interval（<=0 / NaN）会让 `i * interval < ms` 永不前进，陷入死循环；
// 统一退化到这个安全默认值，保证每轮至少前进一个正步长。
export const DEFAULT_INTERVAL_MS = 200

export async function waitUntil(probe, pred, ms = 4000, sleep = (t) => new Promise((r) => setTimeout(r, t)), intervalMs = DEFAULT_INTERVAL_MS) {
  const step = intervalMs > 0 ? intervalMs : DEFAULT_INTERVAL_MS
  let last = null
  for (let i = 0; i * step < ms; i++) {
    last = await probe()
    if (pred(last)) return last
    await sleep(step)
  }
  return last
}
