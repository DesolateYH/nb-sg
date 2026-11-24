import { describe, it, expect } from 'vitest'
import { Connection, type SocketLike, type ConnHandlers } from '../client/net/Connection'
import type { ServerMsg } from '../shared/protocol'
import { emptyEquipped } from '../shared/equip'
import { emptyStats } from '../shared/stats'
import { HOME_STATION } from '../shared/waystation'
import {
  selfRepairReport, selfRepairText, sanitizeSelfFrame,
  auditSelfSanitizer, hasNonFinite,
} from '../shared/domain/player/selfSanitize'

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
  it('数值列（exp/expNext/wuzhu/attackCd/castRemain/skillCds）坏值归零，合法值逐位保留', () => {
    const bad = drive({
      exp: 'oops', expNext: null, wuzhu: -5, attackCd: {}, castRemain: 'NaN',
      skillCds: [1, null, '3', -4],
    }).self
    expect(bad.exp).toBe(0)
    expect(bad.expNext).toBe(1)
    expect(bad.wuzhu).toBe(0)
    expect(bad.attackCd).toBe(0)
    expect(bad.castRemain).toBe(0)
    expect(bad.skillCds).toEqual([1, 0, 0, 0])

    const good = drive({
      exp: 123, expNext: 456, wuzhu: 50, attackCd: 1.5, castRemain: 0.25,
      skillCds: [0, 1, 2, 3, 4, 5, 6],
    }).self
    expect(good.exp).toBe(123)
    expect(good.expNext).toBe(456)
    expect(good.wuzhu).toBe(50)
    expect(good.attackCd).toBe(1.5)
    expect(good.castRemain).toBe(0.25)
    expect(good.skillCds).toEqual([0, 1, 2, 3, 4, 5, 6])
  })

  it('装备/悬赏/锁定目标/落点四类坏值收敛回「没有」，合法值逐位保留', () => {
    const bad = drive({
      equipped: { weapon: 'bujia', armor: '__proto__', accessory: ['yupei'] },
      bounty: { id: '__proto__', killed: -1 },
      targetId: 42,
      moveTarget: { x: NaN, y: 5 },
    }).self
    expect(bad.equipped).toEqual(emptyEquipped())
    expect(bad.bounty).toBeNull()
    expect(bad.targetId).toBeNull()
    expect(bad.moveTarget).toBeNull()

    const good = drive({
      equipped: { weapon: 'tiejian', armor: null, accessory: 'yupei' },
      bounty: { id: 'zhuyeqing', killed: 3 },
      targetId: 'm1',
      moveTarget: { x: 12, y: 34 },
    }).self
    expect(good.equipped).toEqual({ weapon: 'tiejian', armor: null, accessory: 'yupei' })
    expect(good.bounty).toEqual({ id: 'zhuyeqing', killed: 3 })
    expect(good.targetId).toBe('m1')
    expect(good.moveTarget).toEqual({ x: 12, y: 34 })
  })

  it('修复报告列出被改的列并给可读文案', () => {
    const clean = drive({}).self
    expect(selfRepairReport(clean)).toEqual({ repaired: [], kept: 10, total: 10, ok: true })
    expect(selfRepairText(selfRepairReport(clean))).toContain('正常')

    const bad = {
      ...clean, exp: null, skillCds: [1, null], equipped: null,
      bounty: { id: 'nope' }, targetId: 7, moveTarget: { x: NaN, y: 0 },
    }
    const rep = selfRepairReport(bad)
    expect(rep.ok).toBe(false)
    expect(rep.repaired).toEqual(expect.arrayContaining([
      'exp', 'skillCds', 'equipped', 'bounty', 'targetId', 'moveTarget',
    ]))
    expect(rep.kept).toBe(rep.total - rep.repaired.length)
    const text = selfRepairText(rep)
    expect(text).toContain(String(rep.repaired.length))
    expect(text).toContain('exp')
  })

  it('报告要认出被净化丢掉的未知键，不把改写过的列报成正常', () => {
    const raw = {
      ...drive({}).self,
      equipped: { weapon: 'tiejian', armor: null, accessory: null, newSlot: 'x' },
      bounty: { id: 'zhuyeqing', killed: 2, reward: 99 },
      moveTarget: { x: 1, y: 2, z: 9 },
    }
    const rep = selfRepairReport(raw)
    expect(rep.repaired).toEqual(expect.arrayContaining(['equipped', 'bounty', 'moveTarget']))
    expect(rep.ok).toBe(false)
  })

  it('非对象输入十列全报修复，文案不为空', () => {
    for (const raw of [null, undefined, 42, 'self']) {
      const rep = selfRepairReport(raw)
      expect(rep.repaired).toHaveLength(10)
      expect(rep.kept).toBe(0)
      expect(rep.ok).toBe(false)
      expect(selfRepairText(rep).length).toBeGreaterThan(0)
    }
  })

  it('净化器不变量审计：默认样本全绿，抛错与嵌套 NaN 能被抓出', () => {
    expect(auditSelfSanitizer()).toEqual({ ok: true, problems: [] })
    const throwing = new Proxy({}, { get() { throw new Error('boom') } })
    const audited = auditSelfSanitizer([throwing])
    expect(audited.ok).toBe(false)
    expect(audited.problems.length).toBeGreaterThan(0)
    expect(hasNonFinite({ a: [1, NaN] })).toBe(true)
    expect(hasNonFinite({ a: [1, Infinity] })).toBe(true)
    expect(hasNonFinite({ a: [1, 2] })).toBe(false)
  })

  it('净化输出幂等、十列齐全、容器不与坏输入共享引用', () => {
    const raw = {
      ...drive({}).self,
      skillCds: [1, null], equipped: null, moveTarget: { x: 1, y: 2 },
    }
    expect(auditSelfSanitizer([raw]).ok).toBe(true)
    const out = sanitizeSelfFrame(raw)
    expect(Object.keys(out)).toHaveLength(10)
    expect(sanitizeSelfFrame(out)).toEqual(out)
    expect(out.skillCds).not.toBe(raw.skillCds)
    expect(out.equipped).not.toBe(raw.equipped)
    expect(out.moveTarget).not.toBe(raw.moveTarget)
  })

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
