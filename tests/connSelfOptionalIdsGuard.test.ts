import { describe, it, expect } from 'vitest'
import { Connection, type SocketLike, type ConnHandlers } from '../client/net/Connection'
import type { ServerMsg } from '../shared/protocol'

class FakeSocket implements SocketLike {
  readyState = 0
  private ls: Record<string, Array<(ev: unknown) => void>> = {}
  addEventListener(t: string, cb: (ev: unknown) => void): void { (this.ls[t] ??= []).push(cb) }
  send(): void {}
  close(): void { this.readyState = 3 }
  fire(t: string, ev: unknown): void { for (const cb of [...(this.ls[t] ?? [])]) cb(ev) }
  open(): void { this.readyState = 1; this.fire('open', {}) }
}

function drive(over: Record<string, unknown>): Record<string, unknown> {
  const sock = new FakeSocket()
  let out: Record<string, unknown> = {}
  const handlers: Partial<ConnHandlers> = {
    onWelcome: () => {},
    onSnapshot: (m) => { out = (m as Extract<ServerMsg, { t: 'snapshot' }>).self as unknown as Record<string, unknown> },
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
      exp: 0, expNext: 100, wuzhu: 0, attackCd: 0, skillCds: [], castRemain: 0,
      inventory: [], equipped: {}, bounty: null, visited: [], stats: {}, party: [],
      invitedBy: null, duelFoe: null, duelInvitedBy: null, targetId: null, moveTarget: null,
      ...over,
    },
    players: [{ id: 'me' }], mobs: [], drops: [], projectiles: [], fields: [], gathered: [],
  }) })
  return out
}

describe('self 可选 id 字段的守门', () => {
  it('非字符串的邀请/切磋 id 归 null，不给比较逻辑塞对象', () => {
    const s = drive({ invitedBy: 42, duelFoe: {}, duelInvitedBy: [] })
    expect(s.invitedBy).toBeNull()
    expect(s.duelFoe).toBeNull()
    expect(s.duelInvitedBy).toBeNull()
  })

  it('合法 id 与 null 逐位保留', () => {
    const s = drive({ invitedBy: 'a', duelFoe: 'b', duelInvitedBy: null })
    expect(s.invitedBy).toBe('a')
    expect(s.duelFoe).toBe('b')
    expect(s.duelInvitedBy).toBeNull()
  })
})
