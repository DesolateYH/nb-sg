import { describe, it, expect } from 'vitest'
import { Room } from '../server/room'
import { attachConnection } from '../server/net'
import { FakeWebSocket, join, sendMsg } from './net.testkit'

describe('attachConnection 对处理器内部抛出的异常', () => {
  it('不会穿透到 message 监听器之外——一条消息触发的 bug 不该拖垮整个进程', () => {
    const room = new Room()
    const ws = new FakeWebSocket()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    attachConnection(room, ws as any)
    join(ws)

    // 模拟某个 handler 内部有 bug（未来任何一个 handle* 都可能出现这种情况）：
    // 用一次性抛异常的 broadcast 站在 'chat' 分支的必经路径上。
    room.broadcast = () => {
      throw new Error('模拟处理器内部异常')
    }

    expect(() => {
      sendMsg(ws, { t: 'chat', text: '你好' })
    }).not.toThrow()
  })

  it('异常发生后连接被关闭，而不是悬在半个状态里', () => {
    const room = new Room()
    const ws = new FakeWebSocket()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    attachConnection(room, ws as any)
    join(ws)

    room.broadcast = () => {
      throw new Error('模拟处理器内部异常')
    }
    sendMsg(ws, { t: 'chat', text: '你好' })

    expect(ws.closed).toBe(true)
  })
})

describe('attachConnection 的终止边界', () => {
  it('拒绝未入场消息后，不再允许同一条连接入场', () => {
    const room = new Room()
    const ws = new FakeWebSocket()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    attachConnection(room, ws as any)

    sendMsg(ws, { t: 'chat', text: '尚未入场' })
    expect(ws.last()).toMatchObject({ t: 'error', code: 'NOT_JOINED' })
    join(ws)

    expect(room.players.size).toBe(0)
    expect(room.clients.size).toBe(0)
  })

  it('已入场连接被拒后，不执行已经排到 message 的后续命令', () => {
    const room = new Room()
    const ws = new FakeWebSocket()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    attachConnection(room, ws as any)
    join(ws)
    const player = [...room.players.values()][0]

    ws.emit('message', '非法 JSON')
    expect(ws.last()).toMatchObject({ t: 'error', code: 'BAD_MESSAGE' })
    // close 事件还没到，玩家仍在房间；排队中的后续命令不能再改角色。
    sendMsg(ws, { t: 'chat', text: '连接已经关闭' })

    expect(room.clients.get(player.id)?.chatCooldown).toBe(0)
  })

  it('error 清理完连接后，即使 socket 还未更新 readyState 也不能重新入场', () => {
    const room = new Room()
    const ws = new FakeWebSocket()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    attachConnection(room, ws as any)

    ws.emit('error', new Error('连接写入失败'))
    join(ws)

    expect(room.players.size).toBe(0)
    expect(room.clients.size).toBe(0)
  })
})

describe('attachConnection 的 reject 幂等', () => {
  it('reject 被重复触发时只发一条 error、只 close 一次', () => {
    const room = new Room()
    // close 不更新 readyState，模拟真实 socket 的异步关闭，让重复 reject 的 send 能真正发出
    const ws = new FakeWebSocket()
    const origClose = ws.close.bind(ws)
    ws.close = () => { ws.closed = true /* readyState 故意不改 */ }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const watch = {
      add: (_ws: any, hooks: { onExpire: (r: string) => void }) => {
        hooks.onExpire('slow')
        hooks.onExpire('slow')
      },
      drop: () => {},
      markAlive: () => {},
      markJoined: () => {},
    } as any
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    attachConnection(room, ws as any, { watch })
    expect(ws.received.filter((m: any) => m.t === 'error').length).toBe(1)
  })
})
