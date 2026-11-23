import { describe, it, expect } from 'vitest'
import { Connection, type SocketLike, type ConnHandlers } from '../client/net/Connection'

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

function driveError(frame: Record<string, unknown>) {
  const sock = new FakeSocket()
  const errors: Array<{ code: string; message: string }> = []
  const states: Array<{ phase: string; message: string | null }> = []
  const handlers: Partial<ConnHandlers> = {
    onWelcome: () => {}, onSnapshot: () => {}, onChat: () => {}, onEvents: () => {},
    onError: (m) => { errors.push({ code: m.code, message: m.message }) },
    onState: (s) => { states.push({ phase: s.phase, message: s.message }) },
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
  sock.fire('message', { data: JSON.stringify(frame) })
  return { errors, states, conn }
}

describe('error 帧的字段守门', () => {
  it('message 不是字符串时不会把对象交给 onError / 界面', () => {
    const { errors, states } = driveError({
      t: 'error', code: 'BAD_MESSAGE', message: { bad: 1 },
    })
    expect(errors).toHaveLength(1)
    expect(typeof errors[0].message).toBe('string')
    expect(states.at(-1)!.message).toBe(errors[0].message)
  })

  it('code 不是字符串时按未知错误处理，不会进重试分类', () => {
    const { errors } = driveError({ t: 'error', code: 42, message: 'x' })
    expect(errors).toHaveLength(1)
    expect(typeof errors[0].code).toBe('string')
  })

  it('合法 error 帧逐位不变', () => {
    const { errors } = driveError({ t: 'error', code: 'ROOM_FULL', message: '房间满了' })
    expect(errors).toEqual([{ code: 'ROOM_FULL', message: '房间满了' }])
  })
})
