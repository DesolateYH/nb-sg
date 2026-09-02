import { describe, it, expect } from 'vitest'
import { Room } from '../server/room'
import { attachConnection } from '../server/net'

/**
 * 最小的 ws.WebSocket 替身：只实现 attachConnection 用到的那四个面
 * （on / send / close / readyState+OPEN），不连真网络。
 */
class FakeWebSocket {
  readonly OPEN = 1
  readyState = 1
  closed = false
  private listeners: Record<string, Array<(...args: unknown[]) => void>> = {}
  private sent: string[] = []

  on(event: string, cb: (...args: unknown[]) => void): void {
    ;(this.listeners[event] ??= []).push(cb)
  }

  send(json: string): void {
    this.sent.push(json)
  }

  close(): void {
    this.closed = true
    this.readyState = 3
  }

  emit(event: string, ...args: unknown[]): void {
    for (const cb of this.listeners[event] ?? []) cb(...args)
  }

  lastSent(): unknown {
    return JSON.parse(this.sent[this.sent.length - 1])
  }
}

function join(ws: FakeWebSocket): void {
  ws.emit('message', JSON.stringify({ t: 'join', nickname: '甲', cls: 'jianshi' }))
}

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
      ws.emit('message', JSON.stringify({ t: 'chat', text: '你好' }))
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
    ws.emit('message', JSON.stringify({ t: 'chat', text: '你好' }))

    expect(ws.closed).toBe(true)
  })
})
