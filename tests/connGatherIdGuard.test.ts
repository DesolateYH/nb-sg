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

function drive(gathered: unknown[]): string[] {
  const sock = new FakeSocket()
  let out: string[] = []
  const handlers: Partial<ConnHandlers> = {
    onWelcome: () => {},
    onSnapshot: (m) => { out = (m as Extract<ServerMsg, { t: 'snapshot' }>).gathered },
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
    players: [{ id: 'me' }], mobs: [], drops: [], projectiles: [], fields: [], gathered,
  }) })
  return out
}

describe('采集冷却 id 的守门', () => {
  it('空字符串与非字符串 id 在入口被剔掉', () => {
    expect(drive(['', 'zhusun1', 42, null, 'lugen1'])).toEqual(['zhusun1', 'lugen1'])
  })

  it('合法 id 逐位保留', () => {
    expect(drive(['zhusun1', 'lugen1'])).toEqual(['zhusun1', 'lugen1'])
  })
})
