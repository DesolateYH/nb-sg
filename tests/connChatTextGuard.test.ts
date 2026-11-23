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

function driveChat(msg: Record<string, unknown>): Array<{ text: unknown; nickname: unknown }> {
  const sock = new FakeSocket()
  const got: Array<{ text: unknown; nickname: unknown }> = []
  const handlers: Partial<ConnHandlers> = {
    onWelcome: () => {}, onSnapshot: () => {}, onEvents: () => {}, onError: () => {}, onState: () => {},
    onChat: (m) => { got.push({ text: m.text, nickname: m.nickname }) },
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
    },
    players: [{ id: 'me' }], mobs: [], drops: [], projectiles: [], fields: [], gathered: [],
  }) })
  sock.fire('message', { data: JSON.stringify(msg) })
  return got
}

describe('聊天帧的字段守门', () => {
  it('text / nickname 不是字符串时不上送，不给界面塞对象', () => {
    expect(driveChat({ t: 'chat', playerId: 'x', nickname: {}, text: 'hi' })).toEqual([])
    expect(driveChat({ t: 'chat', playerId: 'x', nickname: 'y', text: { bad: 1 } })).toEqual([])
  })

  it('合法聊天帧逐位不变', () => {
    expect(driveChat({ t: 'chat', playerId: 'x', nickname: 'y', text: 'hi' }))
      .toEqual([{ text: 'hi', nickname: 'y' }])
  })
})
