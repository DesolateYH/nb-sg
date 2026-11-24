import { describe, it, expect } from 'vitest'
import { Reconciler, validReconcileFrame } from '../client/net/Reconciler'
import { BAJUN_EAST } from '../shared/map'
import { maxHpFor } from '../shared/classes'
import { CENTER_X, CENTER_Y } from '../shared/constants'
import { clonePlayer } from '../shared/sim'
import { emptyEquipped } from '../shared/equip'
import { emptyStats } from '../shared/stats'
import type { PlayerState } from '../shared/types'
import type { PlayerNet, SelfNet } from '../shared/protocol'
import { sanitizeSelfFrame } from '../shared/domain/player/selfSanitize'

const MAP = BAJUN_EAST

function mkPlayer(): PlayerState {
  return {
    id: 'p1', nickname: '甲', cls: 'jianshi', visited: ['cun'],
    x: CENTER_X, y: CENTER_Y, vx: 0, vy: 0, facing: 0,
    hp: maxHpFor('jianshi', 1), maxHp: maxHpFor('jianshi', 1), level: 1, exp: 0, wuzhu: 0,
    inventory: [], equipped: emptyEquipped(), bounty: null, stats: emptyStats(),
    combat: 0, regenAcc: 0, moveTarget: null, path: [], targetId: null,
    castTarget: null, castSlot: -1, attackCd: 0, skillCds: [0, 0, 0, 0, 0, 0, 0],
    statuses: [], castRemain: 0, respawn: 0, dead: false, anim: 'idle',
  }
}

function frames(p: PlayerState): { net: PlayerNet; self: SelfNet } {
  const net: PlayerNet = {
    id: p.id, nickname: p.nickname, cls: p.cls,
    x: p.x, y: p.y, vx: p.vx, vy: p.vy, facing: p.facing,
    hp: p.hp, maxHp: p.maxHp, level: p.level, kills: p.stats.kills,
    anim: p.anim, dead: p.dead, respawn: p.respawn, statuses: [],
  }
  const self: SelfNet = {
    exp: p.exp, expNext: 100, wuzhu: p.wuzhu,
    attackCd: p.attackCd, skillCds: [...p.skillCds], castRemain: p.castRemain,
    inventory: [], equipped: emptyEquipped(), bounty: null,
    visited: ['cun'], stats: emptyStats(), party: [],
    invitedBy: null, duelFoe: null, duelInvitedBy: null,
    targetId: null, moveTarget: null,
  }
  return { net, self }
}

function reconciler() {
  const r = new Reconciler()
  r.init(clonePlayer(mkPlayer()))
  return r
}

describe('快照数值帧守门', () => {
  it('损坏的 self 列经入口净化后能通过 Reconciler 帧守门（未净化则被拒）', () => {
    const { net, self } = frames(mkPlayer())
    const bad = {
      ...self, exp: NaN, expNext: 0, wuzhu: Infinity, attackCd: null,
      castRemain: 'x', skillCds: [1, NaN], targetId: 42, moveTarget: { x: NaN, y: 0 },
    }
    expect(validReconcileFrame(net, bad as unknown as SelfNet)).toBe(false)
    const safe = { ...bad, ...sanitizeSelfFrame(bad) } as SelfNet
    expect(validReconcileFrame(net, safe)).toBe(true)
  })

  it('干净帧通过；任一被和解拷贝的数值字段非有限都拒', () => {
    const clean = frames(mkPlayer())
    expect(validReconcileFrame(clean.net, clean.self)).toBe(true)
    const bads: Array<[string, (f: { net: PlayerNet; self: SelfNet }) => void]> = [
      ['net.hp', (f) => { f.net.hp = NaN }],
      ['net.maxHp', (f) => { f.net.maxHp = Infinity }],
      ['net.vx', (f) => { f.net.vx = NaN }],
      ['net.vy', (f) => { f.net.vy = Infinity }],
      ['net.facing', (f) => { f.net.facing = NaN }],
      ['net.level', (f) => { f.net.level = Infinity }],
      ['net.respawn', (f) => { f.net.respawn = NaN }],
      ['net.kills', (f) => { f.net.kills = NaN }],
      ['self.exp', (f) => { f.self.exp = NaN }],
      ['self.wuzhu', (f) => { f.self.wuzhu = Infinity }],
      ['self.attackCd', (f) => { f.self.attackCd = NaN }],
      ['self.castRemain', (f) => { f.self.castRemain = Infinity }],
      ['self.skillCds', (f) => { f.self.skillCds[2] = NaN }],
      ['self.moveTarget.x', (f) => { f.self.moveTarget = { x: NaN, y: 0 } }],
      ['self.moveTarget.y', (f) => { f.self.moveTarget = { x: 0, y: Infinity } }],
      ['self.targetId', (f) => { f.self.targetId = 42 as never }],
    ]
    for (const [name, corrupt] of bads) {
      const f = frames(mkPlayer())
      corrupt(f)
      expect(validReconcileFrame(f.net, f.self), name).toBe(false)
    }
  })

  it('带 NaN 生命的快照整单丢弃，本地血不被毒掉、纠偏为 0', () => {
    const r = reconciler()
    const before = r.local.hp
    const { net, self } = frames(mkPlayer())
    net.hp = NaN
    const drift = r.reconcile(net, self, -1, MAP, null)
    expect(drift).toBe(0)
    expect(r.local.hp).toBe(before)
    expect(Number.isFinite(r.local.hp)).toBe(true)
  })

  it('带无限攻击 CD 的快照整单丢弃，本地 CD 不被毒掉', () => {
    const r = reconciler()
    const { net, self } = frames(mkPlayer())
    self.attackCd = Infinity
    expect(r.reconcile(net, self, -1, MAP, null)).toBe(0)
    expect(Number.isFinite(r.local.attackCd)).toBe(true)
  })

  it('moveTarget 坐标非有限时整单丢弃，本地落点不被 NaN 污染', () => {
    const r = reconciler()
    const { net, self } = frames(mkPlayer())
    self.moveTarget = { x: NaN, y: 0 }
    expect(r.reconcile(net, self, -1, MAP, null)).toBe(0)
    expect(r.local.moveTarget).toBeNull()
  })
})
