/**
 * guide-check 的 waitQuest 抽成可注入探针/时钟的通用轮询。
 * 语义与原实现一致：每 intervalMs 探一次，谓词命中立刻返回，超时返回最后值。
 */
export async function waitUntil(probe, pred, ms = 4000, sleep = (t) => new Promise((r) => setTimeout(r, t)), intervalMs = 200) {
  let last = null
  for (let i = 0; i * intervalMs < ms; i++) {
    last = await probe()
    if (pred(last)) return last
    await sleep(intervalMs)
  }
  return last
}
