import { describe, it, expect } from 'vitest'
import { Room } from '../server/room'
import { attachConnection } from '../server/net'
import { MIN_CLIENT_VERSION, PROTOCOL_VERSION } from '../shared/protocol'
import { FakeWebSocket, join } from './net.testkit'

/* eslint-disable @typescript-eslint/no-explicit-any */

describe('版本握手', () => {
  it('MIN_CLIENT_VERSION 现在是 1 —— 这一轮不该把任何正在玩的人踢下线', () => {
    expect(MIN_CLIENT_VERSION).toBe(1)
  })

  it('不带 ver 的旧页面照样进得来', () => {
    const room = new Room()
    const ws = new FakeWebSocket()
    attachConnection(room, ws as any)
    join(ws) // 引入 ver 之前的那种 join
    const msg = ws.last() as { t: string; ver: number }
    expect(msg.t).toBe('welcome')
    expect(room.players.size).toBe(1)
    expect(ws.closed).toBe(false)
  })

  it('welcome 回的是服务端自己的协议版本，客户端据此判断谁老了', () => {
    const room = new Room()
    const ws = new FakeWebSocket()
    attachConnection(room, ws as any)
    join(ws, { ver: PROTOCOL_VERSION })
    expect((ws.last() as { ver: number }).ver).toBe(PROTOCOL_VERSION)
  })

  it('比服务端新的 ver 也放行 —— 这一侧只管「够不够老」', () => {
    const room = new Room()
    const ws = new FakeWebSocket()
    attachConnection(room, ws as any)
    join(ws, { ver: PROTOCOL_VERSION + 5 })
    expect((ws.last() as { t: string }).t).toBe('welcome')
  })

  it('ver 不是正整数时当作没带，而不是把一次合法入场判成消息非法', () => {
    const room = new Room()
    const ws = new FakeWebSocket()
    attachConnection(room, ws as any)
    ws.emit('message', JSON.stringify({ t: 'join', nickname: '甲', cls: 'jianshi', ver: 'x' }))
    expect((ws.last() as { t: string }).t).toBe('welcome')
  })
})
