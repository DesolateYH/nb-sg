import { describe, it, expect } from 'vitest'
import { Connection, type SocketLike, type ConnHandlers } from '../client/net/Connection'

class FakeSocket implements SocketLike {
  readyState = 0
  readonly sent: string[] = []
  private ls: Record<string, Array<(ev: unknown) => void>> = {}
  addEventListener(t: string, cb: (ev: unknown) => void): void { (this.ls[t] ??= []).push(cb) }
  send(d: string): void { this.sent.push(d) }
  close(): void { this.readyState = 3 }
  fire(t: string, ev: unknown): void { for (const cb of [...(this.ls[t] ?? [])]) cb(ev) }
  open(): void { this.readyState = 1; this.fire('open', {}) }
  first(): Record<string, unknown> { return JSON.parse(this.sent[0]) }
}

function drive(stored: string | null): Record<string, unknown> {
  const sock = new FakeSocket()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: () => stored },
  })
  const handlers: Partial<ConnHandlers> = {
    onWelcome: () => {}, onSnapshot: () => {}, onChat: () => {},
    onEvents: () => {}, onError: () => {}, onState: () => {},
  }
  const conn = new Connection('ws://x', handlers as ConnHandlers, {
    now: () => 1000, setTimer: () => 1, clearTimer: () => {}, open: () => sock,
  })
  conn.open({ nickname: '甲', cls: 'jianshi', token: 'join-token' })
  sock.open()
  return sock.first()
}

describe('重连凭据的空串兜底', () => {
  it('localStorage 里是空串时退回入场传入的 token', () => {
    expect(drive('')).toMatchObject({ t: 'join', token: 'join-token' })
  })

  it('没有存储记录时同样退回入场 token', () => {
    expect(drive(null)).toMatchObject({ t: 'join', token: 'join-token' })
  })

  it('存着有效 token 时优先用它', () => {
    expect(drive('stored-token')).toMatchObject({ t: 'join', token: 'stored-token' })
  })
})
