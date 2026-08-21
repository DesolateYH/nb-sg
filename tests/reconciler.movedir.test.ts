import { describe, it, expect } from 'vitest'
import { Reconciler } from '../client/net/Reconciler'
import { BAJUN_EAST } from '../shared/map'
import { CLASSES, attackCdFor, attackRangeOf, castTimeOf, maxHpFor } from '../shared/classes'
import { CENTER_X, CENTER_Y, SIM_DT } from '../shared/constants'
import { clonePlayer, stepPlayer, type StepCtx } from '../shared/sim'
import type { Command, Input, PlayerState } from '../shared/types'
import type { PlayerNet, SelfNet } from '../shared/protocol'

const MAP = BAJUN_EAST

function mkPlayer(): PlayerState {
  const c = CLASSES.jianshi
  return {
    id: 'p1', nickname: '甲', cls: 'jianshi',
    x: CENTER_X, y: CENTER_Y, vx: 0, vy: 0, facing: 0,
    hp: maxHpFor('jianshi', 1), maxHp: maxHpFor('jianshi', 1), level: 1, exp: 0, wuzhu: 0,
    hasSkill: false, inventory: [],
    moveTarget: null, path: [], moveDir: null, targetId: null, castTarget: null,
    attackCd: 0, skillCd: 0, stun: 0, slow: 0, castRemain: 0,
    respawn: 0, dead: false, anim: 'idle',
  }
}

const CTX: StepCtx = {
  dt: SIM_DT, map: MAP, speed: CLASSES.jianshi.speed,
  attackCd: attackCdFor('jianshi', 1), skillCd: CLASSES.jianshi.skillCd,
  castTime: castTimeOf('jianshi'), attackRange: attackRangeOf('jianshi'),
  targetPos: null,
}

function toNet(p: PlayerState): PlayerNet {
  return {
    id: p.id, nickname: p.nickname, cls: p.cls,
    x: p.x, y: p.y, vx: p.vx, vy: p.vy, facing: p.facing,
    hp: p.hp, maxHp: p.maxHp, level: p.level,
    anim: p.anim, stun: p.stun, slow: p.slow, dead: p.dead, respawn: p.respawn,
  }
}

function toSelf(p: PlayerState): SelfNet {
  return {
    exp: p.exp, expNext: 100, wuzhu: p.wuzhu, hasSkill: p.hasSkill,
    attackCd: p.attackCd, skillCd: p.skillCd, castRemain: p.castRemain,
    inventory: p.inventory,
    targetId: p.targetId,
    moveTarget: p.moveTarget ? { ...p.moveTarget } : null,
    moveDir: p.moveDir,
  }
}

/** 权威侧：从同一个起点跑同一批输入，作为对照组 */
function authoritative(from: PlayerState, inputs: Input[]): PlayerState {
  const p = clonePlayer(from)
  for (const inp of inputs) stepPlayer(p, inp.cmd, CTX)
  return p
}

describe('摇杆的预测与和解', () => {
  it('持续按住 200 步，纠偏距离恒为 0', () => {
    const r = new Reconciler()
    r.init(mkPlayer())
    const server = mkPlayer()
    const applied: Input[] = []

    for (let seq = 0; seq < 200; seq++) {
      // 只有第一步带命令，其余为 null —— 摇杆方向不变就不重发，
      // 这正是「命令之间的 null 子步」那条路径
      const cmd: Command | null = seq === 0 ? { type: 'moveDir', dir: 32 } : null
      const input: Input = { seq, cmd }
      r.predict(input, MAP, null)
      applied.push(input)

      stepPlayer(server, cmd, CTX)
      const drift = r.reconcile(toNet(server), toSelf(server), seq, MAP, null)
      expect(drift).toBeCloseTo(0, 9)
    }
    const ref = authoritative(mkPlayer(), applied)
    expect(r.local.x).toBeCloseTo(ref.x, 9)
    expect(r.local.y).toBeCloseTo(ref.y, 9)
    // 真的走了一段，不是「两边都没动所以恒为 0」。
    // 阈值取 50 而不是 200×3.67=733：dir 32 朝东南 45°，会撞上中心村的房子，
    // 实测只挪 90 px。撞墙之后是走 slide 那条分支，**那条路径的和解也收敛**——
    // 这个用例因此顺带覆盖了滑墙。
    expect(Math.hypot(r.local.x - CENTER_X, r.local.y - CENTER_Y)).toBeGreaterThan(50)
  })

  it('ack 之后先有两个 null 子步、第三步才按下摇杆 —— 不发散', () => {
    // 这是 SelfNet 必须带 moveDir 的那条路径。基准是 clonePlayer(当前状态) 建的，
    // 里面的 moveDir 是「现在」（已经按下）而不是 ackSeq 那一刻（还没按下）。
    // 不用权威值覆盖，前两个重放子步就会拿着当前方向空跑出位移，
    // 而权威侧那两步根本没动。
    const r = new Reconciler()
    r.init(mkPlayer())
    const server = mkPlayer()

    r.predict({ seq: 0, cmd: null }, MAP, null)
    stepPlayer(server, null, CTX)
    expect(r.reconcile(toNet(server), toSelf(server), 0, MAP, null)).toBeCloseTo(0, 9)

    // 客户端往前跑三步：两个 null，然后按下摇杆
    r.predict({ seq: 1, cmd: null }, MAP, null)
    r.predict({ seq: 2, cmd: null }, MAP, null)
    r.predict({ seq: 3, cmd: { type: 'moveDir', dir: 0 } }, MAP, null)
    expect(r.local.moveDir).toBe(0) // 「现在」确实已经按下了

    // 服务器这时才推进到 seq 1，此刻权威侧 moveDir 仍为 null
    stepPlayer(server, null, CTX)
    expect(server.moveDir).toBeNull()
    const drift = r.reconcile(toNet(server), toSelf(server), 1, MAP, null)
    expect(drift).toBeCloseTo(0, 9)
  })

  it('摇杆改方向时也不发散', () => {
    const r = new Reconciler()
    r.init(mkPlayer())
    const server = mkPlayer()

    for (let seq = 0; seq < 120; seq++) {
      // 每 20 步转 45°
      const cmd: Command | null = seq % 20 === 0
        ? { type: 'moveDir', dir: ((seq / 20) * 32) & 255 }
        : null
      r.predict({ seq, cmd }, MAP, null)
      stepPlayer(server, cmd, CTX)
      expect(r.reconcile(toNet(server), toSelf(server), seq, MAP, null)).toBeCloseTo(0, 9)
    }
  })

  it('客户端跑在服务端前面 20 步仍不发散', () => {
    const r = new Reconciler()
    r.init(mkPlayer())
    const server = mkPlayer()
    const inflight: Input[] = []
    const LEAD = 20

    for (let seq = 0; seq < 200; seq++) {
      const cmd: Command | null = seq === 0 ? { type: 'moveDir', dir: 96 } : null
      const input: Input = { seq, cmd }
      r.predict(input, MAP, null)
      inflight.push(input)
      if (inflight.length > LEAD) {
        const inp = inflight.shift()!
        stepPlayer(server, inp.cmd, CTX)
        const drift = r.reconcile(toNet(server), toSelf(server), inp.seq, MAP, null)
        expect(drift).toBeCloseTo(0, 9)
      }
    }
  })

  it('摇杆与点地移动来回切换也不发散 —— 两套语义互斥得干净', () => {
    const r = new Reconciler()
    r.init(mkPlayer())
    const server = mkPlayer()

    for (let seq = 0; seq < 240; seq++) {
      let cmd: Command | null = null
      if (seq % 60 === 0) cmd = { type: 'moveDir', dir: 64 }
      else if (seq % 60 === 30) cmd = { type: 'moveTo', x: CENTER_X + 200, y: CENTER_Y }
      r.predict({ seq, cmd }, MAP, null)
      stepPlayer(server, cmd, CTX)
      expect(r.reconcile(toNet(server), toSelf(server), seq, MAP, null)).toBeCloseTo(0, 9)
    }
  })

  it('松手（stop）在途中被确认时也不发散', () => {
    const r = new Reconciler()
    r.init(mkPlayer())
    const server = mkPlayer()

    for (let seq = 0; seq < 60; seq++) {
      const cmd: Command | null = seq === 0
        ? { type: 'moveDir', dir: 0 }
        : seq === 30 ? { type: 'stop' } : null
      r.predict({ seq, cmd }, MAP, null)
      stepPlayer(server, cmd, CTX)
      expect(r.reconcile(toNet(server), toSelf(server), seq, MAP, null)).toBeCloseTo(0, 9)
    }
    expect(r.local.moveDir).toBeNull()
  })
})
