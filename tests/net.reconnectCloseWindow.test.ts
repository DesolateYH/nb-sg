import { describe, it, expect, beforeEach } from 'vitest'
import { Connection, type SocketLike } from '../client/net/Connection'
import { errorRetry, PROTOCOL_VERSION } from '../shared/protocol'

class FakeSocket implements SocketLike {
  readyState = 0
  private ls: Record<string, ((ev: unknown) => void)[]> = {}
  addEventListener(type: string, cb: (ev: unknown) => void): void {
    ;(this.ls[type] ??= []).push(cb)
  }
  send(): void {}
  close(): void { this.readyState = 3 }
  fireOpen(): void {
    this.readyState = 1
    for (const cb of this.ls.open ?? []) cb({})
  }
  fireMessage(msg: unknown): void {
    for (const cb of this.ls.message ?? []) cb({ data: JSON.stringify(msg) })
  }
}

function harness() {
  const phases: string[] = []
  const sockets: FakeSocket[] = []
  const conn = new Connection('ws://t', {
    onWelcome: () => {}, onSnapshot: () => {}, onChat: () => {},
    onEvents: () => {}, onError: () => {},
    onState: (s) => { phases.push(s.phase) },
  }, {
    now: () => 0,
    setTimer: () => 1,
    clearTimer: () => {},
    open: () => { const s = new FakeSocket(); sockets.push(s); return s },
  })
  conn.open({ nickname: '甲', cls: 'jianshi' })
  const s = sockets[0]
  s.fireOpen()
  s.fireMessage({ t: 'welcome', playerId: 'p1', token: 'tok', ver: PROTOCOL_VERSION })
  s.fireMessage({
    t: 'snapshot', tick: 1, ackSeq: -1, self: {},
    players: [{ id: 'p1' }], mobs: [], drops: [],
    projectiles: [], fields: [], gathered: [],
  })
  return { s, phases, conn }
}

beforeEach(() => {
  delete (globalThis as { localStorage?: Storage }).localStorage
})

describe('同凭据重连撞上关闭窗口时的 ALREADY_JOINED', () => {
  it('该错误码必须可重试，而不是一次性终止自动重连', () => {
    expect(errorRetry('ALREADY_JOINED')).toBe('retry')
  })

  it('在线连接收到 ALREADY_JOINED 后进入退避重试，不是 stopped', () => {
    const h = harness()
    expect(h.phases.at(-1)).toBe('online')
    h.s.fireMessage({ t: 'error', code: 'ALREADY_JOINED', message: '这个角色已经在别处登录了' })
    expect(h.phases.at(-1)).toBe('retry')
  })

  it('真正不可重试的错误仍然终止，分类没有整体放松', () => {
    expect(errorRetry('VERSION_MISMATCH')).toBe('stop')
    expect(errorRetry('TOO_MANY_ATTEMPTS')).toBe('stop')
    expect(errorRetry('NOT_JOINED')).toBe('stop')
    const h = harness()
    h.s.fireMessage({ t: 'error', code: 'VERSION_MISMATCH', message: '旧版本' })
    expect(h.phases.at(-1)).toBe('stopped')
  })
})
