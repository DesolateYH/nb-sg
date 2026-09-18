import { describe, it, expect, vi } from 'vitest'
import { Room } from '../server/room'
import { attachConnection } from '../server/net'
import { errorRetry } from '../shared/protocol'
import { FakeWebSocket, join } from './net.testkit'

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * 把「还肯接待的最老版本」抬到 2，验证真的抬上去之后旧页面看到什么。
 *
 * 为什么要替换而不是直接改 shared/protocol.ts：那是两端共用的契约，
 * 这一轮它就该是 1（旧页面还玩得下去）。而第 3、6、7 轮真正改变客户端
 * 对快照的理解时会把它抬上去 —— 到那一刻这条路径必须已经是对的，
 * 不能等到踢人的那天才第一次跑。
 */
vi.mock('../shared/protocol', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../shared/protocol')>()),
  MIN_CLIENT_VERSION: 2,
}))

describe('把 MIN_CLIENT_VERSION 抬上去之后', () => {
  it('不带 ver 的旧页面收到可读的刷新提示，然后被断开', () => {
    const room = new Room()
    const ws = new FakeWebSocket()
    attachConnection(room, ws as any)
    join(ws)

    const msg = ws.last() as { t: string; code: string; message: string }
    expect(msg.t).toBe('error')
    expect(msg.code).toBe('VERSION_MISMATCH')
    // 「说清刷新页面」是这条提示的全部意义 —— 只报一个版本号，
    // 玩家不知道自己该做什么
    expect(msg.message).toContain('刷新')
    expect(ws.closed).toBe(true)
    expect(room.players.size).toBe(0)
  })

  it('这个码不该被自动重试 —— 再连一百次也还是同一份旧页面', () => {
    expect(errorRetry('VERSION_MISMATCH')).toBe('stop')
  })

  it('带够版本号的页面照常进得来，说明拦的是版本而不是所有人', () => {
    const room = new Room()
    const ws = new FakeWebSocket()
    attachConnection(room, ws as any)
    join(ws, { ver: 2 })
    expect((ws.last() as { t: string }).t).toBe('welcome')
    expect(room.players.size).toBe(1)
  })
})
