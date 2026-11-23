/**
 * 浏览器验收脚本共用的 CDP page 轮询。
 *
 * browser-check.mjs 与 guide-check.mjs 原来各抄一份 40×250ms 的循环，
 * 参数和行为容易漂移；这里给唯一出处，并把 fetch/sleep 注入出去便于单测。
 */
export async function waitForCdpPage(port, opts = {}) {
  const {
    fetchImpl = fetch,
    sleep = (ms) => new Promise((r) => setTimeout(r, ms)),
    attempts = 40,
    intervalMs = 250,
  } = opts
  for (let i = 0; i < attempts; i++) {
    try {
      const r = await fetchImpl(`http://127.0.0.1:${port}/json/list`)
      const list = await r.json()
      const page = list.find((t) => t.type === 'page')
      if (page) return page
    } catch { /* 还没起来 */ }
    await sleep(intervalMs)
  }
  throw new Error('CDP 连不上')
}
