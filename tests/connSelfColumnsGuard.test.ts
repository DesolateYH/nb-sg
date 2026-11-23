import { describe, it, expect } from 'vitest'
import { Connection, type SocketLike, type ConnHandlers } from '../client/net/Connection'
import type { ServerMsg } from '../shared/protocol'
import { emptyEquipped } from '../shared/equip'
import { emptyStats } from '../shared/stats'
import { HOME_STATION } from '../shared/waystation'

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
      exp: 0, expNext: 100, wuzhu: 0, attackCd: 0, skillCds: [0, 0, 0, 0, 0, 0, 0],
      castRemain: 0, inventory: [], equipped: emptyEquipped(), bounty: null,
      visited: [HOME_STATION], stats: emptyStats(), party: [], invitedBy: null,
      duelFoe: null, duelInvitedBy: null, targetId: null, moveTarget: null,
      ...over,
    },
    players: [{ id: 'me' }], mobs: [], drops: [], projectiles: [], fields: [], gathered: [],
  }) })
  if (!snap) throw new Error('没有收到快照')
  return snap
}

describe('客户端网络入口的其余 self 列守门', () => {
  it('坏 stats 被净化，精英夹回击杀数', () => {
    const self = drive({ stats: { kills: -5, elites: 2, deaths: NaN, bounties: 1.5 } }).self
    expect(self.stats).toEqual({ kills: 0, elites: 0, deaths: 0, bounties: 0 })
  })

  it('合法 visited / stats 逐位不变', () => {
    const self = drive({ visited: [HOME_STATION, 'xigu2'], stats: { kills: 7, elites: 3, deaths: 1, bounties: 2 } }).self
    expect(self.visited).toEqual([HOME_STATION, 'xigu2'])
    expect(self.stats).toEqual({ kills: 7, elites: 3, deaths: 1, bounties: 2 })
  })
})
