import { describe, it, expect } from 'vitest'
import { Room } from '../server/room'
import { attachConnection } from '../server/net'
import { FakeWebSocket, join } from './net.testkit'

describe('同一个 token 不能同时有两条活连接', () => {
  it('第二次用同一个 token 加入会被拒绝，而不是悄悄建出第二个玩家', () => {
    const room = new Room()

    const ws1 = new FakeWebSocket()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    attachConnection(room, ws1 as any)
    join(ws1)
    const welcome = ws1.last() as { t: string; token: string }
    expect(welcome.t).toBe('welcome')

    const ws2 = new FakeWebSocket()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    attachConnection(room, ws2 as any)
    join(ws2, { token: welcome.token })

    // 两个标签页拿同一份存档登录：不该各自建一个新玩家——那样断线时
    // 各自存一份档，后存的覆盖先存的，静默丢进度
    expect(room.players.size).toBe(1)
    const toWs2 = ws2.last() as { t: string }
    expect(toWs2.t).toBe('error')
  })
})
