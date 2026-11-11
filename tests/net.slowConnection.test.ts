import { describe, it, expect } from 'vitest'
import { Room } from '../server/room'
import { attachConnection } from '../server/net'
import { ConnectionWatch } from '../server/infrastructure/connectionWatch'
import { errorRetry } from '../shared/protocol'
import { FakeWebSocket, join } from './net.testkit'

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * 慢连接与失活在**协议层**是什么样子。
 * 真实 socket 上的积压与影响面见 tests/server.connection.test.ts ——
 * 那边验不了「客户端收到哪个码」，因为被断的那一侧正是读不动的那一侧。
 */
function setup(over: Record<string, number> = {}) {
  let t = 1_000_000
  const watch = new ConnectionWatch({
    pingIntervalMs: 10_000,
    pongTimeoutMs: 30_000,
    joinDeadlineMs: 10_000,
    sendBufferMax: 64 * 1024,
    slowGraceMs: 3_000,
    closeGraceMs: 1_000,
    now: () => t,
    ...over,
  })
  const room = new Room()
  const ws = new FakeWebSocket()
  attachConnection(room, ws as any, { watch })
  return { room, ws, watch, advance: (ms: number) => { t += ms } }
}

describe('慢连接在协议层', () => {
  it('缓冲持续超上限的人收到 SLOW_CONNECTION，并被移出房间', () => {
    const { room, ws, watch, advance } = setup()
    join(ws)
    expect(room.players.size).toBe(1)

    ws.bufferedAmount = 200 * 1024
    for (let i = 0; i < 4; i++) { advance(1_000); watch.sweep() }

    const msg = ws.last() as { t: string; code: string; message: string }
    expect(msg.t).toBe('error')
    expect(msg.code).toBe('SLOW_CONNECTION')
    expect(msg.message.length).toBeGreaterThan(0)
    // 真实 socket 上，资源是在 close 回调里释放的
    ws.emit('close')
    expect(room.players.size).toBe(0)
  })

  it('这个码可以自动重试 —— 线路一时堵住不是客户端的错', () => {
    expect(errorRetry('SLOW_CONNECTION')).toBe('retry')
  })

  it('入场期限到点的那条连接收到的是 NOT_JOINED', () => {
    const { ws, watch, advance } = setup()
    advance(10_000)
    watch.sweep()
    const msg = ws.last() as { t: string; code: string }
    expect(msg).toMatchObject({ t: 'error', code: 'NOT_JOINED' })
    expect(ws.closed).toBe(true)
  })

  it('失活不发任何消息 —— 对面已经不回话了，发什么都到不了', () => {
    const { ws, watch, advance } = setup()
    join(ws)
    const before = ws.received.length
    advance(30_000)
    watch.sweep()
    expect(ws.received.length).toBe(before)
    expect(ws.terminated).toBe(true)
  })

  it('入场成功之后会跟着心跳收到 ping', () => {
    const { ws, watch, advance } = setup()
    join(ws)
    advance(10_000)
    watch.sweep()
    expect(ws.pings).toBe(1)
  })

  it('连接关掉之后不再被扫 —— 计时表里留着死连接就是慢性泄漏', () => {
    const { ws, watch } = setup()
    join(ws)
    expect(watch.size).toBe(1)
    ws.emit('close')
    expect(watch.size).toBe(0)
  })

  it('已入场连接因协议错误开始关闭后，不配合关闭握手也会及时强关', () => {
    const { ws, watch, advance } = setup()
    // 真正的 ws.close() 会先到 CLOSING，等握手结束才发 close 事件。
    ws.close = () => { ws.closed = true; ws.readyState = 2 }
    join(ws)
    ws.emit('message', '非法 JSON')
    expect(ws.last()).toMatchObject({ t: 'error', code: 'BAD_MESSAGE' })

    watch.sweep()
    advance(1_000)
    watch.sweep()

    expect(ws.terminated).toBe(true)
    expect(watch.size).toBe(0)
  })
})
