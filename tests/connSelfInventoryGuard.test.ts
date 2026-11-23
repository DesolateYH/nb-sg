import { describe, it, expect } from 'vitest'
import { Connection, type SocketLike, type ConnHandlers } from '../client/net/Connection'
import type { ServerMsg } from '../shared/protocol'
import { emptyEquipped } from '../shared/equip'
import { emptyStats } from '../shared/stats'
import { INVENTORY_SLOTS } from '../shared/constants'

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

const BAD_INV = [
  { itemId: '__proto__', count: 1 },
  { itemId: 'jinchuangyao', count: 0 },
  { itemId: 'wuzhu', count: 5 },
  { itemId: 'tiejian', count: 99 },
  ...Array.from({ length: INVENTORY_SLOTS + 3 }, () => ({ itemId: 'jinchuangyao', count: 2 })),
]
const CLEAN_INV = [{ itemId: 'tiejian', count: 1 }, ...Array.from({ length: INVENTORY_SLOTS - 1 }, () => ({ itemId: 'jinchuangyao', count: 2 }))]

function drive(inventory: unknown): ServerMsg[] {
  const sock = new FakeSocket()
  const snaps: ServerMsg[] = []
  const handlers: Partial<ConnHandlers> = {
    onWelcome: () => {},
    onSnapshot: (m) => { snaps.push(m) },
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
      castRemain: 0, inventory, equipped: emptyEquipped(), bounty: null,
      visited: ['cun'], stats: emptyStats(), party: [], invitedBy: null,
      duelFoe: null, duelInvitedBy: null, targetId: null, moveTarget: null,
    },
    players: [{ id: 'me' }], mobs: [], drops: [], projectiles: [], fields: [], gathered: [],
  }) })
  return snaps
}

describe('客户端网络入口的背包守门', () => {
  it('快照 self.inventory 的坏槽位在交给场景之前被净化', () => {
    const snaps = drive(BAD_INV)
    expect(snaps).toHaveLength(1)
    const self = (snaps[0] as Extract<ServerMsg, { t: 'snapshot' }>).self
    expect(self.inventory).toEqual(CLEAN_INV)
  })

  it('合法背包逐位不变', () => {
    const snaps = drive([{ itemId: 'jinchuangyao', count: 3 }])
    const self = (snaps[0] as Extract<ServerMsg, { t: 'snapshot' }>).self
    expect(self.inventory).toEqual([{ itemId: 'jinchuangyao', count: 3 }])
  })
})
