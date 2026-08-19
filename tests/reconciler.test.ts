import { describe, it, expect, beforeEach } from 'vitest'
import { Reconciler } from '../client/net/Reconciler'
import { BAJUN_EAST } from '../shared/map'
import { CLASSES } from '../shared/classes'
import { SIM_DT } from '../shared/constants'
import { stepPlayer, clonePlayer } from '../shared/sim'
import type { Input, PlayerState } from '../shared/types'
import type { PlayerNet, SelfNet } from '../shared/protocol'

function mkPlayer(): PlayerState {
  const c = CLASSES.jianshi
  return {
    id: 'p1', nickname: '甲', cls: 'jianshi',
    x: 200, y: 100, vx: 0, vy: 0, facing: 1, onGround: false,
    hp: c.maxHp, maxHp: c.maxHp, atk: c.atk, level: 1, exp: 0, wuzhu: 0,
    hasSkill: false, inventory: [],
    attackCd: 0, skillCd: 0, stun: 0, slow: 0, castRemain: 0,
    respawn: 0, dead: false, anim: 'idle',
  }
}

function mkInput(seq: number, over: Partial<Input> = {}): Input {
  return { seq, left: false, right: false, jump: false, attack: false, skill: false, ...over }
}

function toNet(p: PlayerState): PlayerNet {
  return {
    id: p.id, nickname: p.nickname, cls: p.cls,
    x: p.x, y: p.y, vx: p.vx, vy: p.vy, facing: p.facing,
    hp: p.hp, maxHp: p.maxHp, level: p.level,
    anim: p.anim, stun: p.stun, slow: p.slow, dead: p.dead, respawn: p.respawn,
  }
}

const SELF: SelfNet = {
  exp: 0, expNext: 100, wuzhu: 0, hasSkill: false,
  attackCd: 0, skillCd: 0, castRemain: 0, inventory: [],
}

/** 独立跑一遍权威模拟，作为对照组 */
function authoritative(from: PlayerState, inputs: Input[]): PlayerState {
  const p = clonePlayer(from)
  const c = CLASSES.jianshi
  for (const inp of inputs) {
    stepPlayer(p, inp, SIM_DT, BAJUN_EAST, c.speed, c.attackCd, c.skillCd, 0)
  }
  return p
}

describe('Reconciler', () => {
  let r: Reconciler
  let start: PlayerState

  beforeEach(() => {
    start = mkPlayer()
    r = new Reconciler()
    r.init(clonePlayer(start))
  })

  it('predict 会立刻改变本地状态', () => {
    const x0 = r.local.x
    r.predict(mkInput(0, { right: true }), BAJUN_EAST)
    expect(r.local.x).toBeGreaterThan(x0)
    expect(r.pendingCount).toBe(1)
  })

  it('predict 把本步触发的动作透出来，调用方据此立刻播本地特效', () => {
    expect(r.predict(mkInput(0), BAJUN_EAST)).toEqual([])
    expect(r.predict(mkInput(1, { attack: true }), BAJUN_EAST)).toEqual([{ type: 'attack' }])
    // 冷却中再按也不该出第二次，否则特效会连闪
    expect(r.predict(mkInput(2, { attack: true }), BAJUN_EAST)).toEqual([])
  })

  it('服务器确认全部输入后，pending 清空且位置等于服务器位置', () => {
    const inputs = [0, 1, 2].map((i) => mkInput(i, { right: true }))
    for (const inp of inputs) r.predict(inp, BAJUN_EAST)
    const srv = authoritative(start, inputs)

    const drift = r.reconcile(toNet(srv), SELF, 2, BAJUN_EAST)
    expect(r.pendingCount).toBe(0)
    expect(r.local.x).toBeCloseTo(srv.x, 6)
    expect(drift).toBeLessThan(0.001)
  })

  it('服务器只确认到一半时，未确认的输入被重放，结果与全量权威模拟一致', () => {
    const inputs = [0, 1, 2, 3, 4, 5].map((i) => mkInput(i, { right: true }))
    for (const inp of inputs) r.predict(inp, BAJUN_EAST)

    const srvHalf = authoritative(start, inputs.slice(0, 3))
    const srvFull = authoritative(start, inputs)

    r.reconcile(toNet(srvHalf), SELF, 2, BAJUN_EAST)
    expect(r.pendingCount).toBe(3)
    expect(r.local.x).toBeCloseTo(srvFull.x, 6)
    expect(r.local.y).toBeCloseTo(srvFull.y, 6)
  })

  it('连续和解不产生震荡：无丢包时每次纠偏距离都趋近于 0', () => {
    const drifts: number[] = []
    let srv = clonePlayer(start)
    for (let seq = 0; seq < 30; seq++) {
      const inp = mkInput(seq, { right: true })
      r.predict(inp, BAJUN_EAST)
      srv = authoritative(srv, [inp])
      drifts.push(r.reconcile(toNet(srv), SELF, seq, BAJUN_EAST))
    }
    for (const d of drifts) expect(d).toBeLessThan(0.001)
  })

  it('服务器把玩家拉回时，本地立刻跟随服务器位置', () => {
    for (let seq = 0; seq < 5; seq++) r.predict(mkInput(seq, { right: true }), BAJUN_EAST)
    const yanked = clonePlayer(start)
    yanked.x = 50
    yanked.y = 300

    const drift = r.reconcile(toNet(yanked), SELF, 4, BAJUN_EAST)
    expect(drift).toBeGreaterThan(100)
    expect(r.local.x).toBeCloseTo(50, 6)
    expect(r.local.y).toBeCloseTo(300, 6)
  })

  it('权威字段（hp/level/hasSkill）以服务器为准，不被本地预测覆盖', () => {
    r.predict(mkInput(0, { right: true }), BAJUN_EAST)
    const srv = authoritative(start, [mkInput(0, { right: true })])
    srv.hp = 33
    srv.level = 4
    r.reconcile(toNet(srv), { ...SELF, hasSkill: true, exp: 77, wuzhu: 12 }, 0, BAJUN_EAST)

    expect(r.local.hp).toBe(33)
    expect(r.local.level).toBe(4)
    expect(r.local.hasSkill).toBe(true)
    expect(r.local.exp).toBe(77)
    expect(r.local.wuzhu).toBe(12)
  })

  it('已确认的输入被丢弃，不会被二次重放', () => {
    for (let seq = 0; seq < 10; seq++) r.predict(mkInput(seq, { right: true }), BAJUN_EAST)
    r.reconcile(toNet(authoritative(start, [])), SELF, 7, BAJUN_EAST)
    expect(r.pendingCount).toBe(2)
  })
})
