import { describe, it, expect } from 'vitest'
import { waitForCdpPage, type CdpPage } from '../scripts/lib/cdp.mjs'

const mkFetch = (responses: Array<unknown>) => {
  const urls: string[] = []
  let i = 0
  return {
    urls,
    fetch: async (url: string) => {
      urls.push(url)
      const r = responses[Math.min(i++, responses.length - 1)]
      if (r instanceof Error) throw r
      return { json: async () => r as CdpPage[] }
    },
  }
}
const noSleep = async () => {}

describe('waitForCdpPage（浏览器验收脚本共用轮询）', () => {
  it('第 N 次才出现 page 时返回它，轮询 URL 用给定端口', async () => {
    const f = mkFetch([[], [], [{ type: 'page', webSocketDebuggerUrl: 'ws://p' }]])
    const p = await waitForCdpPage(9222, { fetchImpl: f.fetch, sleep: noSleep })
    expect(p.webSocketDebuggerUrl).toBe('ws://p')
    expect(f.urls).toEqual(Array(3).fill('http://127.0.0.1:9222/json/list'))
  })

  it('忽略非 page target，直到拿到 page', async () => {
    const f = mkFetch([[{ type: 'browser' }], [{ type: 'page', id: 1 }]])
    expect((await waitForCdpPage(1, { fetchImpl: f.fetch, sleep: noSleep })).id).toBe(1)
  })

  it('短暂 fetch 失败不算失败，继续重试', async () => {
    const f = mkFetch([new Error('ECONNREFUSED'), [{ type: 'page', id: 2 }]])
    expect((await waitForCdpPage(1, { fetchImpl: f.fetch, sleep: noSleep })).id).toBe(2)
  })

  it('超过 attempts 仍未出现 page 时抛 CDP 连不上', async () => {
    const f = mkFetch([[]])
    await expect(waitForCdpPage(1, {
      fetchImpl: f.fetch, sleep: noSleep, attempts: 3,
    })).rejects.toThrow(/CDP 连不上/)
    expect(f.urls.length).toBe(3)
  })

  it('每次失败轮询之间确实等待 intervalMs', async () => {
    const waits: number[] = []
    await expect(waitForCdpPage(1, {
      fetchImpl: mkFetch([[]]).fetch,
      sleep: async (ms) => { waits.push(ms) },
      attempts: 2,
      intervalMs: 250,
    })).rejects.toThrow(/CDP/)
    expect(waits).toEqual([250, 250])
  })
})
