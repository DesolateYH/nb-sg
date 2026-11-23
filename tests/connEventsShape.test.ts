import { describe, it, expect, beforeEach } from 'vitest'
import { Connection, type SocketLike } from '../client/net/Connection'
import { PROTOCOL_VERSION, type ServerMsg } from '../shared/protocol'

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
  const sockets: FakeSocket[] = []
  const events: Extract<ServerMsg, { t: 'events' }>[] = []
  const conn = new Connection('ws://t', {
    onWelcome: () => {},
    onSnapshot: () => {},
    onChat: () => {},
    onEvents: (m) => { events.push(m) },
    onError: () => {},
    onState: () => {},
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
  return { s, events }
}

beforeEach(() => {
  delete (globalThis as { localStorage?: Storage }).localStorage
})

describe('events 报文的元素形状守门', () => {
  it('evs 里的 null 不能透传给逐条解引用的 showEvent', () => {
    const { s, events } = harness()
    s.fireMessage({ t: 'events', evs: [null] })
    const delivered = events.at(-1)?.evs ?? []
    expect(delivered.every((e) => e !== null && typeof e === 'object')).toBe(true)
  })

  it('混入多个坏元素时只保留合法事件，合法事件不丢', () => {
    const { s, events } = harness()
    const good = { type: 'notice', playerId: 'p1', text: '打到了' }
    s.fireMessage({ t: 'events', evs: [null, good, 42, 'x', true] })
    expect(events.at(-1)?.evs).toEqual([good])
  })

  it('全合法的 events 保持原样透传', () => {
    const { s, events } = harness()
    const good = { type: 'notice', playerId: 'p1', text: '照常' }
    s.fireMessage({ t: 'events', evs: [good] })
    expect(events.at(-1)?.evs).toEqual([good])
  })
})
