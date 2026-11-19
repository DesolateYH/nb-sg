import { describe, it, expect, afterEach } from 'vitest'
import WebSocket from 'ws'
import { startServer, type ServerHandle } from '../server/index'
import type { ServerMsg } from '../shared/protocol'
import { isEmptyChatFrame, parseClientMsg } from '../shared/protocol'

let handle: ServerHandle | null = null
const sockets: WebSocket[] = []

afterEach(async () => {
  for (const s of sockets) s.close()
  sockets.length = 0
  if (handle) await handle.close()
  handle = null
})

async function joined(port: number): Promise<WebSocket> {
  const ws = new WebSocket(`ws://127.0.0.1:${port}`)
  sockets.push(ws)
  await new Promise<void>((res, rej) => { ws.once('open', () => res()); ws.once('error', rej) })
  ws.send(JSON.stringify({ t: 'join', nickname: '甲', cls: 'jianshi' }))
  await new Promise<void>((res) => {
    const on = (d: WebSocket.RawData) => {
      if ((JSON.parse(d.toString()) as ServerMsg).t === 'welcome') { ws.off('message', on); res() }
    }
    ws.on('message', on)
  })
  return ws
}

describe('空白聊天不应该踢人', () => {
  it('纯空白消息被认作可忽略的空聊，协议层仍判非法', () => {
    const raw = JSON.stringify({ t: 'chat', text: '   ' })
    expect(isEmptyChatFrame(raw)).toBe(true)
    expect(parseClientMsg(raw)).toBeNull()
    expect(isEmptyChatFrame(JSON.stringify({ t: 'chat', text: '你好' }))).toBe(false)
    expect(isEmptyChatFrame('{oops')).toBe(false)
  })

  it('误发空白后仍能正常发言，连接没有被关掉', async () => {
    handle = await startServer(0, ':memory:')
    const a = await joined(handle.port)
    const seen: string[] = []
    let closed = false
    a.on('close', () => { closed = true })
    a.on('message', (d) => {
      const m = JSON.parse(d.toString()) as ServerMsg
      if (m.t === 'chat') seen.push(m.text)
    })

    a.send(JSON.stringify({ t: 'chat', text: '   ' }))
    await new Promise((r) => setTimeout(r, 100))
    a.send(JSON.stringify({ t: 'chat', text: '正常的一句' }))

    const deadline = Date.now() + 8000
    while (!seen.includes('正常的一句') && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 100))
    }
    expect(closed).toBe(false)
    expect(seen).toContain('正常的一句')
  })
})
