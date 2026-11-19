import { describe, it, expect, beforeEach } from 'vitest'
import {
  Connection, type ConnState, type SocketLike,
} from '../client/net/Connection'
import { MSG_IDLE_MS } from '../client/net/idleWatch'
import { PROTOCOL_VERSION } from '../shared/protocol'

class FakeSocket implements SocketLike {
  readyState = 0
  closed = 0
  readonly sent: string[] = []
  private ls: Record<string, ((ev: unknown) => void)[]> = {}

  addEventListener(type: string, cb: (ev: unknown) => void): void {
    ;(this.ls[type] ??= []).push(cb)
  }
  send(data: string): void { this.sent.push(data) }
  close(): void { this.closed++; this.readyState = 3 }

  fireOpen(): void { this.readyState = 1; this.fire('open', {}) }
  fireMessage(msg: unknown): void { this.fireRaw(JSON.stringify(msg)) }
  fireRaw(data: string): void { this.fire('message', { data }) }

  private fire(type: string, ev: unknown): void {
    for (const cb of [...(this.ls[type] ?? [])]) cb(ev)
  }
}

class Clock {
  now = 1_000_000
  private timers = new Map<number, { at: number; fn: () => void }>()
  private nextId = 1
  setTimer = (fn: () => void, ms: number): number => {
    const id = this.nextId++
    this.timers.set(id, { at: this.now + ms, fn })
    return id
  }
  clearTimer = (id: number): void => { this.timers.delete(id) }
  advance(ms: number): void {
    const end = this.now + ms
    for (;;) {
      const due = [...this.timers.entries()]
        .filter(([, t]) => t.at <= end)
        .sort((a, b) => a[1].at - b[1].at)[0]
      if (!due) break
      this.timers.delete(due[0])
      this.now = due[1].at
      due[1].fn()
    }
    this.now = end
  }
}

function harness() {
  const clock = new Clock()
  const sockets: FakeSocket[] = []
  const states: ConnState[] = []
  const conn = new Connection('ws://test', {
    onWelcome: () => {}, onSnapshot: () => {}, onChat: () => {},
    onEvents: () => {}, onError: () => {}, onState: (s) => { states.push(s) },
  }, {
    now: () => clock.now,
    setTimer: clock.setTimer,
    clearTimer: clock.clearTimer,
    open: () => { const s = new FakeSocket(); sockets.push(s); return s },
  })
  return {
    conn, clock, sockets, states,
    last: () => states[states.length - 1],
    live: () => sockets[sockets.length - 1],
  }
}

function goOnline(h: ReturnType<typeof harness>): void {
  h.conn.open({ nickname: '甲', cls: 'jianshi' })
  h.live().fireOpen()
  h.live().fireMessage({
    t: 'welcome', playerId: 'p1', token: 'tok', ver: PROTOCOL_VERSION,
  })
  h.live().fireMessage({
    t: 'snapshot', tick: 1, ackSeq: -1, self: {},
    players: [{ id: 'p1' }], mobs: [], drops: [],
    projectiles: [], fields: [], gathered: [],
  })
}

beforeEach(() => {
  delete (globalThis as { localStorage?: Storage }).localStorage
})

describe('失活判定只认有效服务器消息', () => {
  it('持续到达的乱码不能冒充心跳：没有有效快照超过失活期限就进入重试', () => {
    const h = harness()
    goOnline(h)
    expect(h.last().phase).toBe('online')

    // 对面停止发有效消息，但线路上还在滴进无法解析的字节，持续 12 秒
    // （> MSG_IDLE_MS）。若把这些字节算作「收到消息」，永远判不出失活。
    const start = h.clock.now
    while (h.clock.now - start < MSG_IDLE_MS + 4000) {
      h.clock.advance(100)
      h.live().fireRaw('{ this is not json')
    }
    expect(h.states.some((s) => s.phase === 'retry')).toBe(true)
  })

  it('非对象的 JSON 报文同样不算心跳', () => {
    const h = harness()
    goOnline(h)
    const start = h.clock.now
    while (h.clock.now - start < MSG_IDLE_MS + 4000) {
      h.clock.advance(100)
      h.live().fireRaw('42')
    }
    expect(h.states.some((s) => s.phase === 'retry')).toBe(true)
  })

  it('有效快照持续到达时仍保持在线，不误判', () => {
    const h = harness()
    goOnline(h)
    const start = h.clock.now
    while (h.clock.now - start < MSG_IDLE_MS + 4000) {
      h.clock.advance(100)
      h.live().fireMessage({
        t: 'snapshot', tick: 2, ackSeq: -1, self: {},
        players: [{ id: 'p1' }], mobs: [], drops: [],
        projectiles: [], fields: [], gathered: [],
      })
    }
    expect(h.last().phase).toBe('online')
  })

  it('能解析但不认识的对象消息仍算心跳：前向兼容不被掐断', () => {
    const h = harness()
    goOnline(h)
    const start = h.clock.now
    while (h.clock.now - start < MSG_IDLE_MS + 4000) {
      h.clock.advance(100)
      h.live().fireMessage({ t: 'future-message-from-newer-server' })
    }
    expect(h.last().phase).toBe('online')
  })
})
