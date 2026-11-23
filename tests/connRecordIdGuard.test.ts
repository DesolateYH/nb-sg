import { describe, it, expect } from 'vitest'
import { Connection, type SocketLike, type ConnHandlers } from '../client/net/Connection'
import type { ServerMsg } from '../shared/protocol'

class FakeSocket implements SocketLike {
  readyState = 0
  readonly sent: string[] = []
  private ls: Record<string, Array<(ev: unknown) => void>> = {}
  addEventListener(t: string, cb: (ev: unknown) => void): void { (this.ls[t] ??= []).push(cb) }
  send(d: string): void { this.sent.push(d) }
  close(): void { this.readyState = 3 }
  fire(t: string, ev: unknown): void { for (const cb of [...(this.ls[t] ?? [])]) cb(ev) }
  open(): void { this.readyState = 1; this.fire('open', {}) }
}

function drive(over: Record<string, unknown>): Extract<ServerMsg, { t: 'snapshot' }> {
  const sock = new FakeSocket()
  let snap: Extract<ServerMsg, { t: 'snapshot' }> | null = null
  const handlers: Partial<ConnHandlers> = {
    onWelcome: () => {},
    onSnapshot: (m) => { snap = m as Extract<ServerMsg, { t: 'snapshot' }> },
    onChat: () => {}, onEvents: () => {}, onError: () => {}, onState: () => {},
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
    ...over,
  }) })
  if (!snap) throw new Error('没有收到快照')
  return snap
}

describe('快照实体记录的 id 守门', () => {
  it('缺 id / 空 id 的记录在入口被剔掉，不再以 undefined 键互相覆盖', () => {
    const snap = drive({
      mobs: [
        { x: 1, y: 2 },
        { id: '', x: 3, y: 4 },
        { id: 42, x: 5, y: 6 },
        { id: 'm1', x: 7, y: 8 },
      ],
    })
    expect(snap.mobs).toEqual([{ id: 'm1', x: 7, y: 8 }])
  })

  it('合法 id 的四类实体逐位保留', () => {
    const snap = drive({
      mobs: [{ id: 'm1', x: 1, y: 2 }],
      drops: [{ id: 'd1', x: 1, y: 2 }],
      projectiles: [{ id: 'p1', x: 1, y: 2 }],
      fields: [{ id: 'f1', x: 1, y: 2 }],
    })
    expect(snap.mobs).toHaveLength(1)
    expect(snap.drops).toHaveLength(1)
    expect(snap.projectiles).toHaveLength(1)
    expect(snap.fields).toHaveLength(1)
  })
})
