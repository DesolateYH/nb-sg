import { describe, it, expect, beforeEach } from 'vitest'
import { Connection, type SocketLike } from '../client/net/Connection'
import { PROTOCOL_VERSION } from '../shared/protocol'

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
  const snapshots: Record<string, unknown>[] = []
  const conn = new Connection('ws://t', {
    onWelcome: () => {}, onSnapshot: (m) => { snapshots.push(m as unknown as Record<string, unknown>) },
    onChat: () => {}, onEvents: () => {}, onError: () => {}, onState: () => {},
  }, {
    now: () => 0, setTimer: () => 1, clearTimer: () => {},
    open: () => { const s = new FakeSocket(); sockets.push(s); return s },
  })
  conn.open({ nickname: '甲', cls: 'jianshi' })
  const s = sockets[0]
  s.fireOpen()
  s.fireMessage({ t: 'welcome', playerId: 'p1', token: 'tok', ver: PROTOCOL_VERSION })
  s.fireMessage(snapshot({}))
  return { s, snapshots }
}

function snapshot(selfOverrides: Record<string, unknown>) {
  return {
    t: 'snapshot', tick: 1, ackSeq: -1,
    self: {
      exp: 0, expNext: 100, wuzhu: 0, attackCd: 0,
      skillCds: [], castRemain: 0, inventory: [], equipped: {},
      bounty: null, visited: [], stats: {}, party: [],
      invitedBy: null, duelFoe: null, duelInvitedBy: null,
      ...selfOverrides,
    },
    players: [{ id: 'p1' }], mobs: [], drops: [],
    projectiles: [], fields: [], gathered: [],
  }
}

beforeEach(() => {
  delete (globalThis as { localStorage?: Storage }).localStorage
})

describe('snapshot.self 内部数组形状守门', () => {
  for (const field of ['visited', 'inventory', 'skillCds']) {
    it(`${field} 为非数组时归一成空数组，不让场景对着 null 展开`, () => {
      const { s, snapshots } = harness()
      const before = snapshots.length
      s.fireMessage(snapshot({ [field]: null }))
      expect(snapshots.length).toBe(before + 1)
      const delivered = snapshots.at(-1)!.self as Record<string, unknown>
      expect(delivered[field]).toEqual([])
    })
  }

  it('合法数组原样保留', () => {
    const { s, snapshots } = harness()
    s.fireMessage(snapshot({ visited: ['village'] }))
    const delivered = snapshots.at(-1)!.self as Record<string, unknown>
    expect(delivered.visited).toEqual(['village'])
  })

  it('合法快照照常上送', () => {
    const { s, snapshots } = harness()
    const before = snapshots.length
    s.fireMessage(snapshot({}))
    expect(snapshots.length).toBe(before + 1)
  })
})
