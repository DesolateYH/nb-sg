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

function drive(party: unknown): string[] {
  const sock = new FakeSocket()
  let out: string[] = []
  const handlers: Partial<ConnHandlers> = {
    onWelcome: () => {}, onSnapshot: (m) => { out = (m as Extract<ServerMsg, { t: 'snapshot' }>).self.party },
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
      inventory: [], equipped: {}, bounty: null, visited: [], stats: {}, party,
      invitedBy: null, duelFoe: null, duelInvitedBy: null, targetId: null, moveTarget: null,
    },
    players: [{ id: 'me' }], mobs: [], drops: [], projectiles: [], fields: [], gathered: [],
  }) })
  return out
}

describe('队伍 id 列表的守门', () => {
  it('非字符串队友 id 在入口被剔掉', () => {
    expect(drive(['a', 42, null, {}, 'b'])).toEqual(['a', 'b'])
  })

  it('合法队伍逐位保留，空数组也不变', () => {
    expect(drive(['a', 'b'])).toEqual(['a', 'b'])
    expect(drive([])).toEqual([])
  })
})
