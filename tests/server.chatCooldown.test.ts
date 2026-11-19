import { describe, it, expect, afterEach } from 'vitest'
import WebSocket from 'ws'
import { startServer, type ServerHandle } from '../server/index'
import type { ServerMsg } from '../shared/protocol'

let handle: ServerHandle | null = null
const sockets: WebSocket[] = []

afterEach(async () => {
  for (const s of sockets) s.close()
  sockets.length = 0
  if (handle) await handle.close()
  handle = null
})

async function joined(port: number, nickname: string): Promise<WebSocket> {
  const ws = new WebSocket(`ws://127.0.0.1:${port}`)
  sockets.push(ws)
  await new Promise<void>((res, rej) => {
    ws.once('open', () => res())
    ws.once('error', rej)
  })
  ws.send(JSON.stringify({ t: 'join', nickname, cls: 'jianshi' }))
  await new Promise<void>((res) => {
    const on = (d: WebSocket.RawData) => {
      if ((JSON.parse(d.toString()) as ServerMsg).t === 'welcome') {
        ws.off('message', on)
        res()
      }
    }
    ws.on('message', on)
  })
  return ws
}

function notices(ws: WebSocket): string[] {
  const out: string[] = []
  ws.on('message', (d) => {
    const m = JSON.parse(d.toString()) as ServerMsg
    if (m.t === 'events') {
      for (const ev of m.evs) if (ev.type === 'notice') out.push(ev.text)
    }
  })
  return out
}

describe('聊天冷却的反馈', () => {
  it('冷却中发言要明确告诉发送者「太快」，而不是静默丢弃', async () => {
    handle = await startServer(0, ':memory:')
    const a = await joined(handle.port, '甲')
    const seen = notices(a)

    a.send(JSON.stringify({ t: 'chat', text: '第一条' }))
    // 分两帧发：同一 WS 帧里的两条只有第一条会被 parseClientMsg 解出，
    // 那种情况是协议层丢消息，不是冷却反馈要管的路径
    await new Promise((r) => setTimeout(r, 60))
    a.send(JSON.stringify({ t: 'chat', text: '第二条' }))
    await new Promise((r) => setTimeout(r, 400))

    expect(seen.some((t) => t.includes('太快'))).toBe(true)
  })

  it('提示带剩余秒数，玩家知道还要等多久', async () => {
    handle = await startServer(0, ':memory:')
    const a = await joined(handle.port, '甲')
    const seen = notices(a)

    a.send(JSON.stringify({ t: 'chat', text: '第一条' }))
    // 分两帧发：同一 WS 帧里的两条只有第一条会被 parseClientMsg 解出，
    // 那种情况是协议层丢消息，不是冷却反馈要管的路径
    await new Promise((r) => setTimeout(r, 60))
    a.send(JSON.stringify({ t: 'chat', text: '第二条' }))
    await new Promise((r) => setTimeout(r, 400))

    const hint = seen.find((t) => t.includes('太快'))
    expect(hint).toMatch(/[0-9]/)
  })
})
