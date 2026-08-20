import { describe, it, expect, afterEach } from 'vitest'
import WebSocket from 'ws'
import { startServer, type ServerHandle } from '../server/index'
import type { ServerMsg } from '../shared/protocol'
import { CHAT_MAX_LEN } from '../shared/constants'

let handle: ServerHandle | null = null
const sockets: WebSocket[] = []

afterEach(async () => {
  for (const s of sockets) s.close()
  sockets.length = 0
  if (handle) await handle.close()
  handle = null
})

function connect(port: number): Promise<WebSocket> {
  const ws = new WebSocket(`ws://127.0.0.1:${port}`)
  sockets.push(ws)
  return new Promise((res, rej) => {
    ws.once('open', () => res(ws))
    ws.once('error', rej)
  })
}

function waitFor(ws: WebSocket, t: ServerMsg['t'], timeoutMs = 3000): Promise<ServerMsg> {
  return new Promise((res, rej) => {
    const timer = setTimeout(() => { ws.off('message', on); rej(new Error(`等待 ${t} 超时`)) }, timeoutMs)
    function on(d: WebSocket.RawData) {
      const m = JSON.parse(d.toString()) as ServerMsg
      if (m.t !== t) return
      clearTimeout(timer)
      ws.off('message', on)
      res(m)
    }
    ws.on('message', on)
  })
}

async function joined(port: number, nickname: string): Promise<WebSocket> {
  const ws = await connect(port)
  ws.send(JSON.stringify({ t: 'join', nickname, cls: 'jianshi' }))
  await waitFor(ws, 'welcome')
  return ws
}

describe('聊天', () => {
  it('一个人发言，所有人都收得到，且带发言者昵称', async () => {
    handle = await startServer(0, ':memory:')
    const a = await joined(handle.port, '甲')
    const b = await joined(handle.port, '乙')

    a.send(JSON.stringify({ t: 'chat', text: '大乔小乔在哪' }))
    const got = await waitFor(b, 'chat')
    if (got.t === 'chat') {
      expect(got.text).toBe('大乔小乔在哪')
      expect(got.nickname).toBe('甲')
    }
  })

  it('超长文本被截断到上限', async () => {
    handle = await startServer(0, ':memory:')
    const a = await joined(handle.port, '甲')
    a.send(JSON.stringify({ t: 'chat', text: '啊'.repeat(300) }))
    const got = await waitFor(a, 'chat')
    if (got.t === 'chat') expect(got.text).toHaveLength(CHAT_MAX_LEN)
  })

  it('2 秒内连发第二条被丢弃', async () => {
    handle = await startServer(0, ':memory:')
    const a = await joined(handle.port, '甲')
    const seen: string[] = []
    a.on('message', (d) => {
      const m = JSON.parse(d.toString()) as ServerMsg
      if (m.t === 'chat') seen.push(m.text)
    })

    a.send(JSON.stringify({ t: 'chat', text: '第一条' }))
    a.send(JSON.stringify({ t: 'chat', text: '第二条' }))
    await new Promise((r) => setTimeout(r, 400))

    expect(seen).toEqual(['第一条'])
  })

  it('冷却过后可以再发', async () => {
    handle = await startServer(0, ':memory:')
    const a = await joined(handle.port, '甲')
    const seen: string[] = []
    a.on('message', (d) => {
      const m = JSON.parse(d.toString()) as ServerMsg
      if (m.t === 'chat') seen.push(m.text)
    })

    a.send(JSON.stringify({ t: 'chat', text: '第一条' }))
    await waitFor(a, 'chat')

    // 冷却是按**服务器 tick** 递减的（loop.refillBudgets 每 tick 扣 TICK_DT），
    // 不是按墙上时间。机器忙起来时 20Hz 会被拖慢，2 秒冷却要花 2 秒以上的
    // 墙上时间才走完——死等一个固定毫秒数会随并行度变化而时灵时不灵。
    // 所以这里轮询重发。重发不会延长冷却：net.ts 的 chat 分支在冷却中直接 return，
    // 不重置 chatCooldown。
    const deadline = Date.now() + 20000
    while (!seen.includes('第三条') && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 250))
      a.send(JSON.stringify({ t: 'chat', text: '第三条' }))
    }

    expect(seen[0]).toBe('第一条')
    expect(seen).toContain('第三条')
  })
})
