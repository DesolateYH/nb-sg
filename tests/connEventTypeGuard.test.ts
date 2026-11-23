import { describe, it, expect } from 'vitest'
import { Connection, type SocketLike, type ConnHandlers } from '../client/net/Connection'
import type { GameEvent } from '../shared/protocol'

class FakeSocket implements SocketLike {
  readyState = 0
  private ls: Record<string, Array<(ev: unknown) => void>> = {}
  addEventListener(t: string, cb: (ev: unknown) => void): void { (this.ls[t] ??= []).push(cb) }
  send(): void {}
  close(): void { this.readyState = 3 }
  fire(t: string, ev: unknown): void { for (const cb of [...(this.ls[t] ?? [])]) cb(ev) }
  open(): void { this.readyState = 1; this.fire('open', {}) }
}

function drive(evs: unknown[]): GameEvent[] {
  const sock = new FakeSocket()
  const batches: GameEvent[][] = []
  const handlers: Partial<ConnHandlers> = {
    onWelcome: () => {}, onSnapshot: () => {}, onChat: () => {},
    onEvents: (m) => { batches.push(m.evs) }, onError: () => {}, onState: () => {},
  }
  const conn = new Connection('ws://x', handlers as ConnHandlers, {
    now: () => 1000, setTimer: () => 1, clearTimer: () => {}, open: () => sock,
  })
  conn.open({ nickname: '甲', cls: 'jianshi' })
  sock.open()
  sock.fire('message', { data: JSON.stringify({
    t: 'welcome', playerId: 'me', token: 't', mapId: 'm', tickRate: 20, ver: 2,
  }) })
  sock.fire('message', { data: JSON.stringify({
    t: 'snapshot', tick: 1, ackSeq: -1,
    self: {
      exp: 0, expNext: 100, wuzhu: 0, attackCd: 0, skillCds: [],
      castRemain: 0, inventory: [], equipped: {}, bounty: null,
      visited: [], stats: {}, party: [], invitedBy: null,
      duelFoe: null, duelInvitedBy: null, targetId: null, moveTarget: null,
    },
    players: [{ id: 'me' }], mobs: [], drops: [], projectiles: [], fields: [], gathered: [],
  }) })
  sock.fire('message', { data: JSON.stringify({ t: 'events', evs }) })
  return batches[0] ?? []
}

describe('事件批次的 type 守门', () => {
  it('缺 type / 非字符串 type 的事件在入口被剔掉', () => {
    const evs = drive([
      {},
      { type: 42 },
      null,
      7,
      { type: 'damage', targetKind: 'mob', targetId: 'm1', amount: 5, x: 0, y: 0 },
    ])
    expect(evs).toHaveLength(1)
    expect((evs[0] as { type: string }).type).toBe('damage')
  })

  it('合法事件逐位保留', () => {
    const evs = drive([
      { type: 'notice', playerId: 'me', text: 'hi' },
      { type: 'chat', playerId: 'x', nickname: 'y', text: 'z' },
    ])
    expect(evs).toHaveLength(2)
  })
})
