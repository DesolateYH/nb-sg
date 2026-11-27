/**
 * guide-check 的 waitQuest 抽成可注入探针/时钟的通用轮询。
 * 语义与原实现一致：每 intervalMs 探一次，谓词命中立刻返回，超时返回最后值。
 */
import { safeIntervalMs } from './waitUntilGuard.mjs'

export { DEFAULT_INTERVAL_MS, MIN_INTERVAL_MS } from './waitUntilGuard.mjs'

export async function waitUntil(probe, pred, ms = 4000, sleep = (t) => new Promise((r) => setTimeout(r, t)), intervalMs = 200) {
  // 非法 interval（<=0 / 非有限 / 趋零）会让 `i * interval < ms` 永不前进，
  // 或一次都不探；统一经守门退化成正步长，保证每轮至少前进一个安全间隔。
  const step = safeIntervalMs(intervalMs)
  let last = null
  for (let i = 0; i * step < ms; i++) {
    last = await probe()
    if (pred(last)) return last
    await sleep(step)
  }
  return last
}
